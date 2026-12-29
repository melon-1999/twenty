import { QUOTE_STATUS } from '../objects/quote.object';
import { buildDerivedUuid } from './confirm-delivery';
import { buildQuoteName, getQuoteNumber } from './quote-number';
import { type RecordClient } from './record-client';

const MAX_VERSION_ATTEMPTS = 100;
const TIME_ZONE = 'Europe/Berlin';

type RevisedQuote = {
  id: string;
  name?: string | null;
  versionNumber?: number | null;
  opportunityId?: string | null;
  quoteDate?: string | null;
  validUntil?: string | null;
  recipient?: string | null;
  salutation?: string | null;
  introText?: string | null;
  deliveryTime?: string | null;
  closingText?: string | null;
  deliveryAddress?: string | null;
  templateId?: string | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const toUtcTime = (isoDate: string): number =>
  new Date(`${isoDate.slice(0, 10)}T00:00:00Z`).getTime();

// Dates left empty are filled by the print, from the quote template.
const buildRevisionDates = (
  { quoteDate, validUntil }: Pick<RevisedQuote, 'quoteDate' | 'validUntil'>,
  now: Date,
): { quoteDate?: string; validUntil?: string } => {
  if (!quoteDate || !validUntil) {
    return {};
  }

  const today = now.toLocaleDateString('sv-SE', { timeZone: TIME_ZONE });
  const validFor = Math.max(toUtcTime(validUntil) - toUtcTime(quoteDate), 0);

  return {
    quoteDate: today,
    validUntil: new Date(toUtcTime(today) + validFor)
      .toISOString()
      .slice(0, 10),
  };
};

export const buildRevisionNumber = (
  number: string,
  versionNumber: number,
  nextVersionNumber: number,
): string => {
  const suffix = `-v${versionNumber}`;
  const baseNumber =
    versionNumber > 1 && number.endsWith(suffix)
      ? number.slice(0, -suffix.length)
      : number;

  return `${baseNumber}-v${nextVersionNumber}`;
};

const fetchRevisedQuote = async (
  client: RecordClient,
  quoteId: string,
): Promise<RevisedQuote | undefined> => {
  const result = await client.query({
    quotes: {
      __args: { filter: { id: { eq: quoteId } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          versionNumber: true,
          opportunityId: true,
          quoteDate: true,
          validUntil: true,
          recipient: true,
          salutation: true,
          introText: true,
          deliveryTime: true,
          closingText: true,
          deliveryAddress: true,
          templateId: true,
        },
      },
    },
  });

  return (result.quotes as Connection<RevisedQuote>)?.edges?.[0]?.node;
};

const isNameTaken = async (
  client: RecordClient,
  name: string,
): Promise<boolean> => {
  const result = await client.query({
    quotes: {
      __args: { filter: { name: { eq: name } }, first: 1 },
      edges: { node: { id: true } },
    },
  });

  return ((result.quotes as Connection<unknown>)?.edges ?? []).length > 0;
};

const fetchExistingRevision = async (
  client: RecordClient,
  revisionId: string,
  previousQuoteId: string,
): Promise<{ id: string; deletedAt?: string | null } | undefined> => {
  const result = await client.query({
    quotes: {
      __args: {
        filter: {
          and: [
            { id: { eq: revisionId } },
            { previousQuoteId: { eq: previousQuoteId } },
            {
              or: [
                { deletedAt: { is: 'NULL' } },
                { deletedAt: { is: 'NOT_NULL' } },
              ],
            },
          ],
        },
        first: 1,
      },
      edges: { node: { id: true, deletedAt: true } },
    },
  });

  return (
    result.quotes as Connection<{ id: string; deletedAt?: string | null }>
  )?.edges?.[0]?.node;
};

// Creating the draft is enough: on-quote-changed prints it from the line items
// the deal has now. Returns the id of the new version.
export const createQuoteRevision = async (
  client: RecordClient,
  quoteId: string,
  now: Date = new Date(),
): Promise<string> => {
  const quote = await fetchRevisedQuote(client, quoteId);
  const number = quote && getQuoteNumber(quote);

  if (!quote || !number) {
    throw new Error(`Quote ${quoteId} has no number to build a version from`);
  }

  const currentVersion = quote.versionNumber ?? 1;

  for (let attempt = 1; attempt <= MAX_VERSION_ATTEMPTS; attempt++) {
    const versionNumber = currentVersion + attempt;
    const name = buildQuoteName(
      buildRevisionNumber(number, currentVersion, versionNumber),
    );

    // An older version can be revised again after a newer one exists.
    if (await isNameTaken(client, name)) {
      continue;
    }

    // Two clicks at once ask for the same id, so only one of them creates it.
    const revisionId = buildDerivedUuid(
      quote.id,
      versionNumber,
      currentVersion,
    );
    const creation = {
      createQuote: {
        __args: {
          data: {
            id: revisionId,
            name,
            versionNumber,
            previousQuoteId: quote.id,
            status: QUOTE_STATUS.DRAFT,
            opportunityId: quote.opportunityId ?? null,
            recipient: quote.recipient ?? '',
            salutation: quote.salutation ?? '',
            introText: quote.introText ?? '',
            deliveryTime: quote.deliveryTime ?? '',
            closingText: quote.closingText ?? '',
            deliveryAddress: quote.deliveryAddress ?? '',
            templateId: quote.templateId ?? '',
            ...buildRevisionDates(quote, now),
          },
        },
        id: true,
      },
    };

    try {
      await client.mutation(creation);
    } catch (error) {
      const existingRevision = await fetchExistingRevision(
        client,
        revisionId,
        quote.id,
      );

      if (!existingRevision) {
        throw error;
      }

      if (existingRevision.deletedAt) {
        continue;
      }
    }

    return revisionId;
  }

  throw new Error(
    `No free version of quote ${quoteId} found after ${MAX_VERSION_ATTEMPTS} attempts`,
  );
};
