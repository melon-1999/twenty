import { MetadataApiClient } from 'twenty-client-sdk/metadata';
import {
  QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_STATUS,
} from '../objects/quote.object';
import { buildQuotePdf, type QuotePdfLine } from './build-quote-pdf';
import { computeLineItemTotalMicros } from './compute-line-item-total-micros';
import { computeQuoteTotals, roundToCentMicros } from './compute-quote-totals';
import { createMetadataClient, fetchMetadataObjects } from './metadata-client';
import { type Money, toMicros } from './money';
import {
  buildLineDetails,
  type LineItemField,
  resolveLineItemFields,
} from './quote-line-details';
import { buildQuoteNumber } from './quote-number';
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
const QUOTE_NAME_PREFIX = 'Angebot ';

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
            pointOfContact: { name: { firstName: true, lastName: true } },
          },
        },
      },
    },
  });

  return (result.quotes as Connection<QuoteNode>)?.edges?.[0]?.node;
};

const fetchTemplate = async (
  client: RecordClient,
): Promise<QuoteTemplate | undefined> => {
  const result = await client.query({
    quoteTemplates: {
      __args: { orderBy: [{ createdAt: 'AscNullsLast' }], first: 1 },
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

  return lineItems;
};

const updateQuote = async (
  client: RecordClient,
  id: string,
  data: Record<string, unknown>,
): Promise<void> => {
  await client.mutation({
    updateQuote: { __args: { id, data }, id: true },
  });
};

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

const getQuoteNumber = (quote: Pick<QuoteNode, 'name'>): string | undefined =>
  quote.name?.startsWith(QUOTE_NAME_PREFIX)
    ? quote.name.slice(QUOTE_NAME_PREFIX.length)
    : undefined;

const waitForOtherPrint = (): Promise<void> =>
  new Promise((resolve) =>
    setTimeout(resolve, Math.random() * MAX_CONFLICT_WAIT_MS),
  );

// Without a template there is no counter to compete for. Writing the name
// before checking it again makes sure one of two prints sees the other.
export const reserveQuoteNumber = async (
  client: RecordClient,
  template:
    | Pick<QuoteTemplate, 'id' | 'numberPrefix' | 'nextNumber'>
    | undefined,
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
    const name = `${QUOTE_NAME_PREFIX}${number}`;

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

  await updateQuote(client, quote.id, {
    hint: 'Keine freie Angebotsnummer gefunden. Bitte die nächste Nummer in der Angebotsvorlage erhöhen',
  });

  throw new Error(
    `No free quote number found after ${MAX_NUMBER_ATTEMPTS} attempts`,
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

export const printQuote = async (quoteId: string): Promise<void> => {
  const client = createRecordClient();
  const quote = await fetchQuote(client, quoteId);

  if (!quote || (quote.status ?? QUOTE_STATUS.DRAFT) !== QUOTE_STATUS.DRAFT) {
    return;
  }

  if (!quote.opportunity) {
    await updateQuote(client, quoteId, { hint: 'Kein Deal verknüpft' });

    return;
  }

  const template = await fetchTemplate(client);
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
    await updateQuote(client, quoteId, {
      hint: 'Der Deal hat keine Positionen',
    });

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
    await updateQuote(client, quoteId, {
      hint: `Preis fehlt: ${missingPrices.join(', ')}`,
    });

    return;
  }

  if (currencyCodes.size > 1) {
    await updateQuote(client, quoteId, {
      hint: 'Die Positionen haben verschiedene Währungen',
    });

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
  const number =
    getQuoteNumber(quote) ??
    (await reserveQuoteNumber(client, template, quote, texts));
  const [currencyCode] = currencyCodes;
  const totals = computeQuoteTotals(
    pricedLines.map(({ line, taxPercent }) => ({
      netMicros: line.totalMicros,
      taxPercent,
    })),
  );
  const footerLeft = template?.footerLeft ?? '';
  const pdf = await buildQuotePdf({
    ...texts,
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

  await updateQuote(client, quoteId, {
    ...texts,
    netTotal: toMoney(totals.netMicros),
    taxTotal: toMoney(totals.taxMicros),
    grossTotal: toMoney(totals.grossMicros),
    file: [{ fileId: uploadedFile.id, label: fileName }],
    hint: hints.join('. '),
  });
};
