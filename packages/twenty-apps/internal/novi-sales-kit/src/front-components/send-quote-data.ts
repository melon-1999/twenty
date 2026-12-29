import {
  openSidePanelPage,
  type OpenSidePanelPageParams,
  SidePanelPages,
} from 'twenty-sdk/front-component';
import { QUOTE_STATUS } from '../objects/quote.object';
import {
  type QuoteEmailSource,
  type QuoteEmailTemplate,
} from '../utils/quote-email';
import { createRecordClient } from '../utils/record-client';

const MAX_TEMPLATES = 200;

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

export type QuoteFile = {
  fileId?: string;
  label?: string | null;
  url?: string | null;
};

export type QuoteToSend = Omit<QuoteEmailSource, 'opportunity'> & {
  id: string;
  status?: string | null;
  hint?: string | null;
  printRequestedAt?: string | null;
  file?: QuoteFile[] | null;
  opportunity?:
    | (NonNullable<QuoteEmailSource['opportunity']> & {
        id: string;
        pointOfContact?: {
          emails?: { primaryEmail?: string | null } | null;
        } | null;
      })
    | null;
};

// Only drafts are printed, so a request left on any other quote never ends.
export const isQuotePdfReady = ({
  file,
  printRequestedAt,
  status,
}: Pick<QuoteToSend, 'file' | 'printRequestedAt' | 'status'>): boolean =>
  !!file?.[0] &&
  !(printRequestedAt && (status ?? QUOTE_STATUS.DRAFT) === QUOTE_STATUS.DRAFT);

const MONEY_SELECTION = { amountMicros: true, currencyCode: true };

export const fetchQuoteToSend = async (
  quoteId: string,
): Promise<
  { quote: QuoteToSend; templates: QuoteEmailTemplate[] } | undefined
> => {
  const result = await createRecordClient().query({
    quotes: {
      __args: { filter: { id: { eq: quoteId } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          status: true,
          hint: true,
          printRequestedAt: true,
          salutation: true,
          deliveryTime: true,
          validUntil: true,
          netTotal: MONEY_SELECTION,
          grossTotal: MONEY_SELECTION,
          file: { fileId: true, label: true, url: true },
          opportunity: {
            id: true,
            name: true,
            company: { name: true },
            pointOfContact: {
              name: { firstName: true, lastName: true },
              emails: { primaryEmail: true },
            },
          },
        },
      },
    },
    emailTemplates: {
      __args: { orderBy: [{ name: 'AscNullsLast' }], first: MAX_TEMPLATES },
      edges: { node: { id: true, name: true, subject: true, body: true } },
    },
  });
  const quote = (result.quotes as Connection<QuoteToSend>)?.edges?.[0]?.node;

  return (
    quote && {
      quote,
      templates: (
        (result.emailTemplates as Connection<QuoteEmailTemplate>)?.edges ?? []
      ).map(({ node }) => node),
    }
  );
};

// Only a draft moves on: sending an accepted quote once more must not reopen it.
export const markQuoteAsSent = async (quoteId: string): Promise<void> => {
  await createRecordClient().mutation({
    updateQuotes: {
      __args: {
        filter: {
          and: [
            { id: { eq: quoteId } },
            { status: { eq: QUOTE_STATUS.DRAFT } },
          ],
        },
        data: { status: QUOTE_STATUS.SENT },
      },
      id: true,
    },
  });
};

// The extra fields are newer than the installed twenty-sdk. An older
// Twenty ignores them and opens the email without text, attachment
// and deal. The server links emails to deals, not to quotes.
type ComposeEmailParams = Extract<
  OpenSidePanelPageParams,
  { page: SidePanelPages.ComposeEmail }
> & {
  defaultBody?: string;
  defaultAttachments?: { id: string; name: string }[];
  contextRecord?: { objectNameSingular: string; recordId: string };
};

export const openQuoteEmail = async ({
  connectedAccountId,
  to,
  subject,
  body,
  file,
  opportunityId,
}: {
  connectedAccountId: string;
  to: string;
  subject: string;
  body: string;
  file: QuoteFile | undefined;
  opportunityId: string | undefined;
}): Promise<void> => {
  const params: ComposeEmailParams = {
    page: SidePanelPages.ComposeEmail,
    connectedAccountId,
    defaultTo: to,
    defaultSubject: subject,
    defaultBody: body,
    defaultAttachments: file?.fileId
      ? [{ id: file.fileId, name: file.label || 'Angebot.pdf' }]
      : [],
    ...(opportunityId
      ? {
          contextRecord: {
            objectNameSingular: 'opportunity',
            recordId: opportunityId,
          },
        }
      : {}),
  };

  await openSidePanelPage(params);
};
