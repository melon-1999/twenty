import { QUOTE_STATUS } from '../objects/quote.object';
import {
  buildQuoteRecipient,
  buildQuoteSalutation,
  type QuoteCompany,
  type QuoteContact,
} from '../utils/quote-recipient';
import { createRecordClient } from '../utils/record-client';

const POLL_INTERVAL_IN_MILLISECONDS = 1000;
const MAX_POLLS = 45;
const MAX_TEMPLATES = 50;

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

type DealNode = {
  company?: QuoteCompany;
  pointOfContact?: QuoteContact;
};

export type QuoteTemplateOption = {
  id: string;
  name?: string | null;
  deliveryTime?: string | null;
};

export type QuoteDraft = {
  recipient: string;
  salutation: string;
  hasLineItems: boolean;
  templates: QuoteTemplateOption[];
};

export type QuoteInput = {
  recipient: string;
  salutation: string;
  deliveryTime: string;
  deliveryAddress: string;
  templateId: string;
};

export type QuoteResult = { isPrinted: boolean; hint: string };

export const fetchQuoteDraft = async (
  opportunityId: string,
): Promise<QuoteDraft | undefined> => {
  const client = createRecordClient();
  const result = await client.query({
    opportunities: {
      __args: { filter: { id: { eq: opportunityId } }, first: 1 },
      edges: {
        node: {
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
    lineItems: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 1 },
      edges: { node: { id: true } },
    },
    quoteTemplates: {
      __args: {
        orderBy: [{ createdAt: 'AscNullsLast' }],
        first: MAX_TEMPLATES,
      },
      edges: { node: { id: true, name: true, deliveryTime: true } },
    },
  });
  const deal = (result.opportunities as Connection<DealNode>)?.edges?.[0]?.node;

  if (!deal) {
    return undefined;
  }

  return {
    recipient: buildQuoteRecipient(deal.company, deal.pointOfContact),
    salutation: buildQuoteSalutation(deal.pointOfContact),
    hasLineItems:
      ((result.lineItems as Connection<{ id: string }>)?.edges ?? []).length >
      0,
    templates: (
      (result.quoteTemplates as Connection<QuoteTemplateOption>)?.edges ?? []
    ).map(({ node }) => node),
  };
};

export const createQuote = async (
  opportunityId: string,
  input: QuoteInput,
): Promise<string | undefined> => {
  const result = await createRecordClient().mutation({
    createQuote: { __args: { data: { ...input, opportunityId } }, id: true },
  });

  return (result.createQuote as { id?: string } | undefined)?.id;
};

export const waitForQuotePdf = async (
  quoteId: string,
): Promise<QuoteResult> => {
  const client = createRecordClient();

  for (let poll = 0; poll < MAX_POLLS; poll++) {
    await new Promise((resolve) => {
      setTimeout(resolve, POLL_INTERVAL_IN_MILLISECONDS);
    });

    const result = await client.query({
      quotes: {
        __args: { filter: { id: { eq: quoteId } }, first: 1 },
        edges: {
          node: { hint: true, file: { fileId: true }, printRequestedAt: true },
        },
      },
    });
    const quote = (
      result.quotes as Connection<{
        hint?: string | null;
        file?: { fileId?: string }[] | null;
        printRequestedAt?: string | null;
      }>
    )?.edges?.[0]?.node;
    const isPrinted = (quote?.file ?? []).length > 0;

    if (!quote?.printRequestedAt && (isPrinted || quote?.hint)) {
      return { isPrinted, hint: quote?.hint ?? '' };
    }
  }

  return { isPrinted: false, hint: '' };
};

// Returns undefined for a quote that is no draft any more.
export const requestQuoteReprint = async (
  quoteId: string,
): Promise<QuoteResult | undefined> => {
  const client = createRecordClient();
  const result = await client.query({
    quotes: {
      __args: { filter: { id: { eq: quoteId } }, first: 1 },
      edges: { node: { status: true } },
    },
  });
  const quote = (result.quotes as Connection<{ status?: string | null }>)
    ?.edges?.[0]?.node;

  if (!quote) {
    throw new Error(`Quote ${quoteId} not found`);
  }

  if ((quote.status ?? QUOTE_STATUS.DRAFT) !== QUOTE_STATUS.DRAFT) {
    return undefined;
  }

  await client.mutation({
    updateQuote: {
      __args: {
        id: quoteId,
        data: { printRequestedAt: new Date().toISOString() },
      },
      id: true,
    },
  });

  return waitForQuotePdf(quoteId);
};
