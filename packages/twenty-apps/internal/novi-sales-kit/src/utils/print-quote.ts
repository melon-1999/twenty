import { MetadataApiClient } from 'twenty-client-sdk/metadata';
import {
  QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_STATUS,
} from '../objects/quote.object';
import { buildQuotePdf, type QuotePdfLine } from './build-quote-pdf';
import { computeLineItemTotalMicros } from './compute-line-item-total-micros';
import { computeQuoteTotals, roundToCentMicros } from './compute-quote-totals';
import { isUuid } from './is-uuid';
import { createMetadataClient, fetchMetadataObjects } from './metadata-client';
import { type Money, toMicros } from './money';
import {
  buildLineDetails,
  type LineItemField,
  resolveLineItemFields,
} from './quote-line-details';
import {
  buildQuoteName,
  buildQuoteNumber,
  getQuoteNumber,
} from './quote-number';
import {
  hasQuoteInputChanged,
  isReprintRequested,
  type QuoteSnapshot,
} from './quote-input';
import {
  buildQuoteRecipient,
  buildQuoteSalutation,
  type QuoteCompany,
  type QuoteContact,
} from './quote-recipient';
import { createRawGraphqlClient, serializeSelection } from './raw-graphql';
import {
  createApplicationRecordClient,
  createRecordClient,
  type RecordClient,
} from './record-client';

const LINE_ITEM_PAGE_SIZE = 200;
const MAX_NUMBER_ATTEMPTS = 100;
const MAX_CONFLICT_WAIT_MS = 500;
const DEFAULT_TAX_PERCENT = 19;
const DEFAULT_VALIDITY_DAYS = 30;
const TIME_ZONE = 'Europe/Berlin';

type StoredFile = { fileId?: string; url?: string | null };

type QuoteTemplate = {
  id: string;
  logo?: StoredFile[] | null;
  tagline?: string | null;
  color?: string | null;
  senderLine?: string | null;
  footerLeft?: string | null;
  footerCenter?: string | null;
  footerRight?: string | null;
  introText?: string | null;
  deliveryTime?: string | null;
  closingText?: string | null;
  taxPercent?: number | null;
  validityDays?: number | null;
  numberPrefix?: string | null;
  nextNumber?: number | null;
  lineItemFields?: string | null;
};

type QuoteNode = {
  id: string;
  name?: string | null;
  status?: string | null;
  quoteDate?: string | null;
  validUntil?: string | null;
  recipient?: string | null;
  salutation?: string | null;
  introText?: string | null;
  deliveryTime?: string | null;
  closingText?: string | null;
  deliveryAddress?: string | null;
  templateId?: string | null;
  printRequestedAt?: string | null;
  createdBy?: { name?: string | null } | null;
  opportunity?: {
    id: string;
    company?: QuoteCompany;
    pointOfContact?: QuoteContact;
  } | null;
};

type QuoteTexts = Record<
  | 'quoteDate'
  | 'validUntil'
  | 'recipient'
  | 'salutation'
  | 'introText'
  | 'deliveryTime'
  | 'closingText',
  string
>;

type LineItemNode = Record<string, unknown> & {
  name?: string | null;
  quantity?: number | null;
  discountPercent?: number | null;
  unitPrice?: Money | null;
  quoteText?: string | null;
  sortOrder?: number | null;
  isOptional?: boolean | null;
  groupLabel?: string | null;
  product?: {
    name?: string | null;
    code?: string | null;
    quoteText?: string | null;
    taxPercent?: number | null;
    price?: Money | null;
  } | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

type LineItemPage =
  | {
      edges?: { node: LineItemNode }[];
      pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
    }
  | null
  | undefined;

const isNil = (value: unknown): value is null | undefined =>
  value === null || value === undefined;

const MONEY_SELECTION = { amountMicros: true, currencyCode: true };

const fetchQuote = async (
  client: RecordClient,
  quoteId: string,
): Promise<QuoteNode | undefined> => {
  const result = await client.query({
    quotes: {
      __args: { filter: { id: { eq: quoteId } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          status: true,
          quoteDate: true,
          validUntil: true,
          recipient: true,
          salutation: true,
          introText: true,
          deliveryTime: true,
          closingText: true,
          deliveryAddress: true,
          templateId: true,
          printRequestedAt: true,
          createdBy: { name: true },
          opportunity: {
            id: true,
            company: {
              name: true,
              address: {
                addressStreet1: true,
                addressStreet2: true,
                addressPostcode: true,
                addressCity: true,
                addressCountry: true,
              },
            },
            pointOfContact: {
              name: { firstName: true, lastName: true },
              salutation: true,
              title: true,
            },
          },
        },
      },
    },
  });

  return (result.quotes as Connection<QuoteNode>)?.edges?.[0]?.node;
};

const fetchFirstTemplate = async (
  client: RecordClient,
  filter: Record<string, unknown>,
): Promise<QuoteTemplate | undefined> => {
  const result = await client.query({
    quoteTemplates: {
      __args: {
        filter,
        orderBy: [{ createdAt: 'AscNullsLast' }],
        first: 1,
      },
      edges: {
        node: {
          id: true,
          logo: { fileId: true, url: true },
          tagline: true,
          color: true,
          senderLine: true,
          footerLeft: true,
          footerCenter: true,
          footerRight: true,
          introText: true,
          deliveryTime: true,
          closingText: true,
          taxPercent: true,
          validityDays: true,
          numberPrefix: true,
          nextNumber: true,
          lineItemFields: true,
        },
      },
    },
  });

  return (result.quoteTemplates as Connection<QuoteTemplate>)?.edges?.[0]?.node;
};

const fetchTemplate = async (
  client: RecordClient,
  templateId: string | null | undefined,
): Promise<QuoteTemplate | undefined> =>
  (templateId && isUuid(templateId)
    ? await fetchFirstTemplate(client, { id: { eq: templateId } })
    : undefined) ?? fetchFirstTemplate(client, {});

// Stable, so line items without an order of their own stay as they were read.
const sortLineItems = (lineItems: LineItemNode[]): LineItemNode[] =>
  [...lineItems].sort(
    (left, right) =>
      Number(isNil(left.sortOrder)) - Number(isNil(right.sortOrder)) ||
      (left.sortOrder ?? 0) - (right.sortOrder ?? 0),
  );

// New records go to the top of a list, so position would print the options
// before the product they belong to.
const fetchLineItems = async (
  opportunityId: string,
  detailFields: LineItemField[],
): Promise<LineItemNode[]> => {
  const details = Object.fromEntries(
    detailFields.map((field) => [field.name, true]),
  );
  const client = createRawGraphqlClient();
  const query = `query QuoteLineItems($opportunityId: UUID!, $after: String) {
      lineItems(
        filter: { opportunityId: { eq: $opportunityId } }
        orderBy: [{ createdAt: AscNullsLast }, { position: DescNullsLast }]
        first: ${LINE_ITEM_PAGE_SIZE}
        after: $after
      ) {
        edges { node { ${serializeSelection({
          ...details,
          id: true,
          name: true,
          quantity: true,
          discountPercent: true,
          unitPrice: MONEY_SELECTION,
          quoteText: true,
          sortOrder: true,
          isOptional: true,
          groupLabel: true,
          product: {
            name: true,
            code: true,
            quoteText: true,
            taxPercent: true,
            price: MONEY_SELECTION,
          },
        })} } }
        pageInfo { hasNextPage endCursor }
      }
    }`;
  const lineItems: LineItemNode[] = [];
  let after: string | null = null;

  do {
    const result: Record<string, unknown> = await client.request(query, {
      opportunityId,
      after,
    });
    const page = result.lineItems as LineItemPage;

    lineItems.push(...(page?.edges ?? []).map(({ node }) => node));
    after = page?.pageInfo?.hasNextPage
      ? (page.pageInfo.endCursor ?? null)
      : null;
  } while (after !== null);

  return sortLineItems(lineItems);
};

// A quote without a status counts as a draft, see isDraft.
const DRAFT_FILTER = {
  or: [{ status: { eq: QUOTE_STATUS.DRAFT } }, { status: { is: 'NULL' } }],
};

const updateDraft = async (
  client: RecordClient,
  quoteId: string,
  data: Record<string, unknown>,
): Promise<void> => {
  await client.mutation({
    updateQuotes: {
      __args: {
        filter: { and: [{ id: { eq: quoteId } }, DRAFT_FILTER] },
        data: { ...data, printRequestedAt: null },
      },
      id: true,
    },
  });
};

// An older PDF must not stay sendable when the current state cannot be printed.
const withdrawPdf = (
  client: RecordClient,
  quoteId: string,
  hint: string,
): Promise<void> => updateDraft(client, quoteId, { hint, file: [] });

class QuotePrintError extends Error {
  constructor(
    message: string,
    readonly hint: string,
  ) {
    super(message);
  }
}

const isQuoteNameTaken = async (
  client: RecordClient,
  name: string,
  quoteId: string,
): Promise<boolean> => {
  const result = await client.query({
    quotes: {
      __args: {
        filter: { and: [{ name: { eq: name } }, { id: { neq: quoteId } }] },
        first: 1,
      },
      edges: { node: { id: true } },
    },
  });

  return (
    ((result.quotes as Connection<{ id: string }>)?.edges ?? []).length > 0
  );
};

const fetchNextNumber = async (
  client: RecordClient,
  templateId: string,
): Promise<number | null> => {
  const result = await client.query({
    quoteTemplates: {
      __args: { filter: { id: { eq: templateId } }, first: 1 },
      edges: { node: { nextNumber: true } },
    },
  });

  return (
    (result.quoteTemplates as Connection<{ nextNumber?: number | null }>)
      ?.edges?.[0]?.node.nextNumber ?? null
  );
};

// Only moves the counter while it still has the value that was read, so two
// quotes printed at once cannot take the same number from it.
const advanceNextNumber = async (
  client: RecordClient,
  templateId: string,
  currentNumber: number | null,
  nextNumber: number,
): Promise<boolean> => {
  const result = await client.mutation({
    updateQuoteTemplates: {
      __args: {
        filter: {
          and: [
            { id: { eq: templateId } },
            {
              nextNumber:
                currentNumber === null ? { is: 'NULL' } : { eq: currentNumber },
            },
          ],
        },
        data: { nextNumber },
      },
      id: true,
    },
  });

  return (
    ((result.updateQuoteTemplates as { id: string }[] | undefined) ?? [])
      .length > 0
  );
};

// Two prints of the same quote can overlap, only one of them names it. The
// texts go along because a first name is the one change that prints nothing.
const renameQuote = async (
  client: RecordClient,
  quoteId: string,
  currentName: string,
  name: string,
  texts: QuoteTexts,
): Promise<boolean> => {
  const result = await client.mutation({
    updateQuotes: {
      __args: {
        filter: {
          and: [{ id: { eq: quoteId } }, { name: { eq: currentName } }],
        },
        data: { name, ...texts },
      },
      id: true,
    },
  });

  return (
    ((result.updateQuotes as { id: string }[] | undefined) ?? []).length > 0
  );
};

const waitForOtherPrint = (): Promise<void> =>
  new Promise((resolve) =>
    setTimeout(resolve, Math.random() * MAX_CONFLICT_WAIT_MS),
  );

// Without a template there is no counter to compete for. Writing the name
// before checking it again makes sure one of two prints sees the other.
export const reserveQuoteNumber = async (
  client: RecordClient,
  template:
    Pick<QuoteTemplate, 'id' | 'numberPrefix' | 'nextNumber'> | undefined,
  quote: Pick<QuoteNode, 'id' | 'name'>,
  texts: QuoteTexts,
): Promise<string> => {
  const applicationClient = createApplicationRecordClient();
  const prefix = template?.numberPrefix ?? '';
  let storedNumber = template?.nextNumber ?? null;
  let sequenceNumber = storedNumber ?? 1;
  let currentName = quote.name ?? '';

  for (let attempt = 0; attempt < MAX_NUMBER_ATTEMPTS; attempt++) {
    const number = buildQuoteNumber(prefix, sequenceNumber, new Date());
    const name = buildQuoteName(number);

    if (await isQuoteNameTaken(applicationClient, name, quote.id)) {
      sequenceNumber += 1;
      continue;
    }

    if (template) {
      const isAdvanced = await advanceNextNumber(
        applicationClient,
        template.id,
        storedNumber,
        sequenceNumber + 1,
      );

      if (!isAdvanced) {
        storedNumber = await fetchNextNumber(applicationClient, template.id);
        sequenceNumber = storedNumber ?? 1;
        continue;
      }

      storedNumber = sequenceNumber + 1;
    }

    if (!(await renameQuote(client, quote.id, currentName, name, texts))) {
      const renamedQuote = await fetchQuote(applicationClient, quote.id);
      const givenNumber = renamedQuote && getQuoteNumber(renamedQuote);

      if (givenNumber !== undefined) {
        return givenNumber;
      }

      if ((renamedQuote?.name ?? '') === currentName) {
        throw new Error(`Quote ${quote.id} could not be numbered`);
      }

      currentName = renamedQuote?.name ?? '';
      continue;
    }

    currentName = name;

    if (!(await isQuoteNameTaken(applicationClient, name, quote.id))) {
      return number;
    }

    sequenceNumber += 1;
    await waitForOtherPrint();
  }

  throw new QuotePrintError(
    `No free quote number found after ${MAX_NUMBER_ATTEMPTS} attempts`,
    'Keine freie Angebotsnummer gefunden. Bitte die nächste Nummer in der Angebotsvorlage erhöhen',
  );
};

const downloadLogo = async (
  template: QuoteTemplate | undefined,
): Promise<Uint8Array | undefined> => {
  const url = template?.logo?.[0]?.url;

  if (!url) {
    return undefined;
  }

  const response = await fetch(new URL(url, process.env.TWENTY_API_URL));

  if (!response.ok) {
    throw new Error(`Logo download failed with status ${response.status}`);
  }

  return new Uint8Array(await response.arrayBuffer());
};

const todayIsoDate = (): string =>
  new Date().toLocaleDateString('sv-SE', { timeZone: TIME_ZONE });

const addDays = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

const isFilled = (value: string | null | undefined): value is string =>
  (value ?? '').trim() !== '';

const isDraft = (quote: QuoteNode | undefined): quote is QuoteNode =>
  quote !== undefined &&
  (quote.status ?? QUOTE_STATUS.DRAFT) === QUOTE_STATUS.DRAFT;

const toQuoteSnapshot = ({
  opportunity,
  ...quote
}: QuoteNode): QuoteSnapshot => ({ ...quote, opportunityId: opportunity?.id });

// Whatever this print or a parallel one filled in from the same state is no
// change. Any other change raised an event that prints on its own.
const isPrintOutdated = (
  quote: QuoteNode,
  currentQuote: QuoteNode,
  name: string | null | undefined,
  texts: QuoteTexts,
): boolean => {
  const current = toQuoteSnapshot(currentQuote);
  const filledTexts = Object.fromEntries(
    Object.entries(texts).filter(
      ([field, text]) => (current[field as keyof QuoteTexts] ?? '') === text,
    ),
  );

  return (
    isReprintRequested(quote, current) ||
    hasQuoteInputChanged(
      { ...toQuoteSnapshot(quote), ...filledTexts, name },
      current,
    )
  );
};

const printDraft = async (
  client: RecordClient,
  quoteId: string,
): Promise<void> => {
  const quote = await fetchQuote(client, quoteId);

  if (!isDraft(quote)) {
    return;
  }

  if (!quote.opportunity) {
    await withdrawPdf(client, quoteId, 'Kein Deal verknüpft');

    return;
  }

  const template = await fetchTemplate(client, quote.templateId);
  const lineItemObject = (
    await fetchMetadataObjects(createMetadataClient())
  ).find((object) => object.nameSingular === 'lineItem');
  const { resolved: detailFields, unknown: unknownFields } =
    resolveLineItemFields(
      template?.lineItemFields ?? '',
      lineItemObject?.fieldsList ?? [],
    );
  const lineItems = await fetchLineItems(quote.opportunity.id, detailFields);

  if (lineItems.length === 0) {
    await withdrawPdf(client, quoteId, 'Der Deal hat keine Positionen');

    return;
  }

  const currencyCodes = new Set<string>();
  const missingPrices: string[] = [];
  const pricedLines = lineItems.flatMap((lineItem) => {
    const { product } = lineItem;
    const unitPrice =
      toMicros(lineItem.unitPrice) === null
        ? product?.price
        : lineItem.unitPrice;
    const unitPriceMicros = toMicros(unitPrice);
    const name = lineItem.name || product?.name || 'Position';

    if (unitPriceMicros === null) {
      missingPrices.push(name);

      return [];
    }

    currencyCodes.add(unitPrice?.currencyCode || 'EUR');

    const quantity = lineItem.quantity ?? 1;
    const discountPercent = lineItem.discountPercent ?? 0;
    const line: QuotePdfLine = {
      quantity,
      code: product?.code ?? '',
      name,
      description: lineItem.quoteText || product?.quoteText || '',
      details: buildLineDetails(detailFields, lineItem),
      discountPercent,
      unitPriceMicros,
      totalMicros: roundToCentMicros(
        computeLineItemTotalMicros({
          quantity,
          unitPriceMicros,
          discountPercent,
        }),
      ),
      isOptional: lineItem.isOptional === true,
      groupLabel: lineItem.groupLabel?.trim() ?? '',
    };

    return [
      {
        line,
        taxPercent:
          product?.taxPercent ?? template?.taxPercent ?? DEFAULT_TAX_PERCENT,
      },
    ];
  });

  if (missingPrices.length > 0) {
    await withdrawPdf(
      client,
      quoteId,
      `Preis fehlt: ${missingPrices.join(', ')}`,
    );

    return;
  }

  if (currencyCodes.size > 1) {
    await withdrawPdf(
      client,
      quoteId,
      'Die Positionen haben verschiedene Währungen',
    );

    return;
  }

  const hints = unknownFields.map(
    (field) => `Feld der Position nicht gefunden: ${field}`,
  );

  if (!template) {
    hints.push('Keine Angebotsvorlage angelegt');
  }

  const logo = await downloadLogo(template).catch((error: unknown) => {
    console.warn('[sales-kit] Quote logo could not be loaded', error);
    hints.push('Logo konnte nicht geladen werden');

    return undefined;
  });

  const quoteDate = quote.quoteDate ?? todayIsoDate();
  const texts: QuoteTexts = {
    quoteDate,
    validUntil:
      quote.validUntil ??
      addDays(quoteDate, template?.validityDays ?? DEFAULT_VALIDITY_DAYS),
    recipient: isFilled(quote.recipient)
      ? quote.recipient
      : buildQuoteRecipient(
          quote.opportunity.company,
          quote.opportunity.pointOfContact,
        ),
    salutation: isFilled(quote.salutation)
      ? quote.salutation
      : buildQuoteSalutation(quote.opportunity.pointOfContact),
    introText: isFilled(quote.introText)
      ? quote.introText
      : (template?.introText ?? ''),
    deliveryTime: isFilled(quote.deliveryTime)
      ? quote.deliveryTime
      : (template?.deliveryTime ?? ''),
    closingText: isFilled(quote.closingText)
      ? quote.closingText
      : (template?.closingText ?? ''),
  };
  let number = getQuoteNumber(quote);

  if (number === undefined) {
    const unnamedQuote = await fetchQuote(client, quoteId);

    // Naming writes the texts too. A name given by a parallel print is fine.
    if (
      !isDraft(unnamedQuote) ||
      isPrintOutdated(quote, unnamedQuote, unnamedQuote.name, texts)
    ) {
      return;
    }

    number = await reserveQuoteNumber(client, template, quote, texts);
  }

  const [currencyCode] = currencyCodes;
  const totals = computeQuoteTotals(
    pricedLines
      .filter(({ line }) => !line.isOptional)
      .map(({ line, taxPercent }) => ({
        netMicros: line.totalMicros,
        taxPercent,
      })),
  );
  const footerLeft = template?.footerLeft ?? '';
  const pdf = await buildQuotePdf({
    ...texts,
    deliveryAddress: quote.deliveryAddress ?? '',
    number,
    currencyCode,
    signatory: [quote.createdBy?.name ?? '', footerLeft.split('\n')[0]]
      .filter(isFilled)
      .join('\n'),
    lines: pricedLines.map(({ line }) => line),
    totals,
    letterhead: {
      logo,
      tagline: template?.tagline ?? '',
      color: template?.color ?? '',
      senderLine: template?.senderLine ?? '',
      footerColumns: [
        footerLeft,
        template?.footerCenter ?? '',
        template?.footerRight ?? '',
      ],
    },
  });
  const fileName = `Angebot-${number.replace(/[^A-Za-z0-9-]+/g, '-')}.pdf`;
  const uploadedFile = await new MetadataApiClient().uploadFile({
    fileBuffer: pdf,
    filename: fileName,
    fieldMetadataUniversalIdentifier: QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
  });
  const toMoney = (amountMicros: number) => ({ amountMicros, currencyCode });

  const itemsSnapshot = {
    currencyCode,
    lines: pricedLines.map(({ line, taxPercent }) => ({ ...line, taxPercent })),
  };

  const currentQuote = await fetchQuote(client, quoteId);

  // Sent while the PDF was being made: what the customer got must stay.
  if (
    !isDraft(currentQuote) ||
    isPrintOutdated(quote, currentQuote, buildQuoteName(number), texts)
  ) {
    return;
  }

  await updateDraft(client, quoteId, {
    ...texts,
    itemsSnapshotJson: JSON.stringify(itemsSnapshot),
    netTotal: toMoney(totals.netMicros),
    taxTotal: toMoney(totals.taxMicros),
    grossTotal: toMoney(totals.grossMicros),
    file: [{ fileId: uploadedFile.id, label: fileName }],
    hint: hints.join('. '),
  });
};

export const printQuote = async (quoteId: string): Promise<void> => {
  const client = createRecordClient();

  try {
    await printDraft(client, quoteId);
  } catch (error) {
    await withdrawPdf(
      client,
      quoteId,
      error instanceof QuotePrintError
        ? error.hint
        : 'Das PDF konnte nicht erzeugt werden',
    ).catch((withdrawError: unknown) =>
      console.error(
        `[sales-kit] PDF of quote ${quoteId} could not be withdrawn`,
        withdrawError,
      ),
    );

    throw error;
  }
};

// The print ends the request of a draft together with its result. Outdated
// prints leave it to the newer one, so only a frozen quote is left here.
export const reprintQuote = async (quoteId: string): Promise<void> => {
  await printQuote(quoteId);
  await createRecordClient().mutation({
    updateQuotes: {
      __args: {
        filter: {
          and: [
            { id: { eq: quoteId } },
            { status: { neq: QUOTE_STATUS.DRAFT } },
            { status: { is: 'NOT_NULL' } },
          ],
        },
        data: { printRequestedAt: null },
      },
      id: true,
    },
  });
};
