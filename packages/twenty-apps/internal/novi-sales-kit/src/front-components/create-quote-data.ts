import {
  buildQuoteRecipient,
  buildQuoteSalutation,
  type QuoteCompany,
  type QuoteContact,
} from '../utils/quote-recipient';
import { createRecordClient } from '../utils/record-client';

const POLL_INTERVAL_IN_MILLISECONDS = 1000;
const MAX_POLLS = 45;

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

type DealNode = {
  company?: QuoteCompany;
  pointOfContact?: QuoteContact;
};

export type QuoteDraft = {
  recipient: string;
  salutation: string;
  deliveryTime: string;
  hasLineItems: boolean;
  hasTemplate: boolean;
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
          pointOfContact: { name: { firstName: true, lastName: true } },
        },
      },
    },
    lineItems: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 1 },
      edges: { node: { id: true } },
    },
    quoteTemplates: {
      __args: { orderBy: [{ createdAt: 'AscNullsLast' }], first: 1 },
      edges: { node: { deliveryTime: true } },
    },
  });
  const deal = (result.opportunities as Connection<DealNode>)?.edges?.[0]?.node;

  if (!deal) {
    return undefined;
  }

  const template = (
    result.quoteTemplates as Connection<{ deliveryTime?: string | null }>
  )?.edges?.[0]?.node;

  return {
    recipient: buildQuoteRecipient(deal.company, deal.pointOfContact),
    salutation: buildQuoteSalutation(deal.pointOfContact),
    deliveryTime: template?.deliveryTime ?? '',
    hasLineItems:
      ((result.lineItems as Connection<{ id: string }>)?.edges ?? []).length >
      0,
    hasTemplate: template !== undefined,
  };
};

export const createQuote = async (
  opportunityId: string,
  texts: Pick<QuoteDraft, 'recipient' | 'salutation' | 'deliveryTime'>,
): Promise<string | undefined> => {
  const result = await createRecordClient().mutation({
    createQuote: { __args: { data: { ...texts, opportunityId } }, id: true },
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
        edges: { node: { hint: true, file: { fileId: true } } },
      },
    });
    const quote = (
      result.quotes as Connection<{
        hint?: string | null;
        file?: { fileId?: string }[] | null;
      }>
    )?.edges?.[0]?.node;
    const isPrinted = (quote?.file ?? []).length > 0;

    if (isPrinted || quote?.hint) {
      return { isPrinted, hint: quote?.hint ?? '' };
    }
  }

  return { isPrinted: false, hint: '' };
};
