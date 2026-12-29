import {
  type InboxMessage,
  type InboxParticipant,
  type InboxThread,
} from '../utils/build-inbox-threads';
import { type ThreadState } from '../utils/inbox-thread-state';
import { createMetadataClient } from '../utils/metadata-client';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { createRecordClient } from '../utils/record-client';
import { fetchRecords } from './use-records';

export type InboxDeal = { id: string; name: string };

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

type MessageNode = Omit<InboxMessage, 'direction' | 'participants'> & {
  messageParticipants?: Connection<
    Omit<InboxParticipant, 'companyId'> & {
      person?: { companyId?: string | null } | null;
    }
  >;
  messageChannelMessageAssociations?: Connection<{ direction?: string | null }>;
};

const MESSAGE_PAGES = 5;
const MESSAGE_PAGE_SIZE = 200;
const ATTACHMENT_COUNT = 100;
const TARGET_COUNT = 200;
const DEAL_COUNT = 20;

const nodesOf = <TNode>(connection: Connection<TNode>): TNode[] =>
  (connection?.edges ?? []).map((edge) => edge.node);

const MESSAGE_ARGS = { orderBy: [{ receivedAt: 'DescNullsLast' }] };

const MESSAGE_NODE = {
  id: true,
  subject: true,
  text: true,
  receivedAt: true,
  headerMessageId: true,
  messageThreadId: true,
  messageParticipants: {
    edges: {
      node: {
        role: true,
        handle: true,
        displayName: true,
        personId: true,
        workspaceMemberId: true,
        person: { companyId: true },
      },
    },
  },
  messageChannelMessageAssociations: {
    edges: { node: { direction: true } },
  },
};

type MessageConnection =
  | {
      edges?: { node: MessageNode }[];
      pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
    }
  | null
  | undefined;

export type InboxMessagePage = {
  messages: InboxMessage[];
  endCursor: string | null;
};

export const fetchInboxMessages = async (
  after: string | null = null,
  maxPages: number = MESSAGE_PAGES,
): Promise<InboxMessagePage> => {
  const client = createRecordClient();
  const nodes: MessageNode[] = [];
  let cursor = after;
  let hasNextPage = true;

  for (let page = 0; page < maxPages && hasNextPage; page++) {
    const result = await client.query({
      messages: {
        __args: {
          ...MESSAGE_ARGS,
          first: MESSAGE_PAGE_SIZE,
          ...(cursor ? { after: cursor } : {}),
        },
        edges: { node: MESSAGE_NODE },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    });
    const connection = result.messages as MessageConnection;

    nodes.push(...nodesOf(connection));
    hasNextPage =
      connection?.pageInfo?.hasNextPage === true &&
      Boolean(connection.pageInfo.endCursor);
    cursor = connection?.pageInfo?.endCursor ?? null;
  }

  return {
    messages: nodes.map(
      ({
        messageParticipants,
        messageChannelMessageAssociations,
        ...message
      }) => ({
        ...message,
        direction:
          nodesOf(messageChannelMessageAssociations)[0]?.direction ?? null,
        participants: nodesOf(messageParticipants).map(
          ({ person, ...participant }) => ({
            ...participant,
            companyId: person?.companyId ?? null,
          }),
        ),
      }),
    ),
    endCursor: hasNextPage ? cursor : null,
  };
};

export type InboxAttachment = {
  id: string;
  name: string;
  url: string;
  targetMessageId: string;
};

type AttachmentNode = {
  id: string;
  name?: string | null;
  targetMessageId?: string | null;
  file?:
    | {
        label?: string | null;
        url?: string | null;
        isDeleted?: boolean | null;
      }[]
    | null;
};

export const fetchMessageAttachments = async (
  messageIds: string[],
): Promise<InboxAttachment[]> => {
  if (messageIds.length === 0) {
    return [];
  }

  const result = await createRecordClient().query({
    attachments: {
      __args: {
        first: ATTACHMENT_COUNT,
        filter: { targetMessageId: { in: messageIds } },
      },
      edges: {
        node: {
          id: true,
          name: true,
          targetMessageId: true,
          file: { label: true, url: true, isDeleted: true },
        },
      },
    },
  });

  return nodesOf(result.attachments as Connection<AttachmentNode>).flatMap(
    (attachment) =>
      (attachment.file ?? [])
        .filter((file) => file.url && file.isDeleted !== true)
        .map((file) => ({
          id: attachment.id,
          name: file.label || attachment.name || '',
          url: file.url ?? '',
          targetMessageId: attachment.targetMessageId ?? '',
        })),
  );
};

export const fetchDealsByThreadId = async (
  threadIds: string[],
): Promise<Record<string, InboxDeal[]>> => {
  if (threadIds.length === 0) {
    return {};
  }

  const result = await createRecordClient().query({
    messageThreadTargets: {
      __args: {
        first: TARGET_COUNT,
        filter: {
          and: [
            { messageThreadId: { in: threadIds } },
            { targetOpportunityId: { is: 'NOT_NULL' } },
          ],
        },
      },
      edges: {
        node: {
          messageThreadId: true,
          targetOpportunity: { id: true, name: true },
        },
      },
    },
  });
  const dealsByThreadId: Record<string, InboxDeal[]> = {};

  for (const target of nodesOf(
    result.messageThreadTargets as Connection<{
      messageThreadId: string;
      targetOpportunity?: InboxDeal | null;
    }>,
  )) {
    const deals = dealsByThreadId[target.messageThreadId] ?? [];

    if (
      target.targetOpportunity &&
      !deals.some((deal) => deal.id === target.targetOpportunity?.id)
    ) {
      dealsByThreadId[target.messageThreadId] = [
        ...deals,
        target.targetOpportunity,
      ];
    }
  }

  return dealsByThreadId;
};

export const fetchOpenDealsOfContact = async (
  contact: InboxParticipant | null,
): Promise<InboxDeal[]> => {
  if (!contact?.personId) {
    return [];
  }

  const result = await createRecordClient().query({
    opportunities: {
      __args: {
        first: DEAL_COUNT,
        filter: {
          and: [
            { dealStatus: { eq: DEAL_STATUS.OPEN } },
            {
              or: [
                { pointOfContactId: { eq: contact.personId } },
                ...(contact.companyId
                  ? [{ companyId: { eq: contact.companyId } }]
                  : []),
              ],
            },
          ],
        },
      },
      edges: { node: { id: true, name: true } },
    },
  });

  return nodesOf(result.opportunities as Connection<InboxDeal>);
};

export const linkThreadToDeal = async (
  threadId: string,
  opportunityId: string,
): Promise<void> => {
  await createRecordClient().mutation({
    createMessageThreadTarget: {
      __args: {
        data: { messageThreadId: threadId, targetOpportunityId: opportunityId },
      },
      id: true,
    },
  });
};

// The server keeps the deleted link as a marker, so it does not link the deal
// of the contact person again with the next email.
export const unlinkThreadFromDeal = async (
  threadId: string,
  opportunityId: string,
): Promise<void> => {
  await createRecordClient().mutation({
    deleteMessageThreadTargets: {
      __args: {
        filter: {
          and: [
            { messageThreadId: { eq: threadId } },
            { targetOpportunityId: { eq: opportunityId } },
          ],
        },
      },
      id: true,
    },
  });
};

export const createDealFromThread = async (
  thread: InboxThread,
): Promise<InboxDeal | undefined> => {
  const name = thread.subject || thread.contact?.displayName || 'Deal';
  const created = await createRecordClient().mutation({
    createOpportunity: {
      __args: {
        data: {
          name,
          pointOfContactId: thread.contact?.personId ?? null,
          companyId: thread.contact?.companyId ?? null,
        },
      },
      id: true,
    },
  });
  const id = (created.createOpportunity as { id?: string } | undefined)?.id;

  if (!id) {
    return undefined;
  }

  await linkThreadToDeal(thread.id, id);

  return { id, name };
};

export const createLeadFromContact = async (
  contact: InboxParticipant,
): Promise<string | undefined> => {
  const created = await createRecordClient().mutation({
    createLead: {
      __args: {
        data: {
          name: contact.displayName || contact.handle || '',
          email: { primaryEmail: contact.handle ?? '' },
        },
      },
      id: true,
    },
  });

  return (created.createLead as { id?: string } | undefined)?.id;
};

export const fetchMyConnectedAccountId = async (): Promise<
  string | undefined
> => {
  const result = await createMetadataClient().query({
    myConnectedAccounts: { id: true },
  });

  return (result.myConnectedAccounts as { id: string }[] | undefined)?.[0]?.id;
};

export const fetchCurrentMemberId = async (
  userId: string | null,
): Promise<string | undefined> => {
  if (!userId) {
    return undefined;
  }

  const result = await createRecordClient().query({
    workspaceMembers: {
      __args: { filter: { userId: { eq: userId } }, first: 1 },
      edges: { node: { id: true } },
    },
  });

  return nodesOf(result.workspaceMembers as Connection<{ id: string }>)[0]?.id;
};

const THREAD_STATE_NODE = {
  id: true,
  messageThreadId: true,
  isArchived: true,
  label: true,
  readAt: true,
};

export const fetchThreadStates = (memberId: string): Promise<ThreadState[]> =>
  fetchRecords<ThreadState>(
    'inboxThreadStates',
    { filter: { memberId: { eq: memberId } } },
    THREAD_STATE_NODE,
    10,
  );

export const saveThreadState = async ({
  memberId,
  thread,
  existing,
  data,
}: {
  memberId: string;
  thread: InboxThread;
  existing: ThreadState | undefined;
  data: Partial<Pick<ThreadState, 'isArchived' | 'label' | 'readAt'>>;
}): Promise<ThreadState> => {
  const client = createRecordClient();

  if (existing) {
    const updated = await client.mutation({
      updateInboxThreadState: {
        __args: { id: existing.id, data },
        ...THREAD_STATE_NODE,
      },
    });

    return updated.updateInboxThreadState as ThreadState;
  }

  const created = await client.mutation({
    createInboxThreadState: {
      __args: {
        data: {
          name: thread.subject || null,
          messageThreadId: thread.id,
          memberId,
          ...data,
        },
      },
      ...THREAD_STATE_NODE,
    },
  });

  return created.createInboxThreadState as ThreadState;
};
