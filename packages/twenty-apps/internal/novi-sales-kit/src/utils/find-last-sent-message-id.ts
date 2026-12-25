import { SEQUENCE_SEND_STATUS } from '../objects/sequence-send.object';
import { type RecordClient } from './record-client';

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

type SentSend = { subject?: string | null; headerMessageId?: string | null };

type RecipientParticipant = {
  message?: {
    headerMessageId?: string | null;
    messageParticipants?: Connection<{
      role?: string | null;
      workspaceMemberId?: string | null;
    }>;
  } | null;
};

const CANDIDATE_COUNT = 50;

// Sends from before the message id was recorded, and mailboxes that report
// none, are looked up among the synced messages of the same sender.
const findSyncedMessageId = async (
  client: RecordClient,
  {
    recipient,
    subject,
    senderId,
    since,
  }: { recipient: string; subject: string; senderId: string; since: string },
): Promise<string | undefined> => {
  const result = await client.query({
    messageParticipants: {
      __args: {
        filter: {
          and: [
            { role: { eq: 'TO' } },
            { handle: { eq: recipient } },
            { message: { receivedAt: { gte: since } } },
            { message: { subject: { eq: subject } } },
          ],
        },
        orderBy: [{ message: { receivedAt: 'DescNullsLast' } }],
        first: CANDIDATE_COUNT,
      },
      edges: {
        node: {
          message: {
            headerMessageId: true,
            messageParticipants: {
              edges: { node: { role: true, workspaceMemberId: true } },
            },
          },
        },
      },
    },
  });
  const participants =
    result.messageParticipants as Connection<RecipientParticipant>;

  return (
    participants?.edges
      ?.map(({ node }) => node.message)
      .find(
        (message) =>
          !!message?.headerMessageId &&
          message.messageParticipants?.edges?.some(
            ({ node }) =>
              node.role === 'FROM' && node.workspaceMemberId === senderId,
          ),
      )?.headerMessageId ?? undefined
  );
};

export const findLastSentMessageId = async (
  client: RecordClient,
  {
    enrollmentId,
    enrolledAt,
    senderId,
    recipient,
  }: {
    enrollmentId: string;
    enrolledAt: string;
    senderId: string;
    recipient: string;
  },
): Promise<string | undefined> => {
  const result = await client.query({
    sequenceSends: {
      __args: {
        filter: {
          and: [
            { enrollmentId: { eq: enrollmentId } },
            { recipient: { eq: recipient } },
            { senderWorkspaceMemberId: { eq: senderId } },
            {
              or: [
                { sendStatus: { eq: SEQUENCE_SEND_STATUS.SENT } },
                { sendStatus: { is: 'NULL' } },
              ],
            },
          ],
        },
        orderBy: [{ createdAt: 'DescNullsLast' }],
        first: 1,
      },
      edges: { node: { subject: true, headerMessageId: true } },
    },
  });
  const lastSend = (result.sequenceSends as Connection<SentSend>)?.edges?.[0]
    ?.node;

  if (lastSend?.headerMessageId) {
    return lastSend.headerMessageId;
  }

  return lastSend?.subject
    ? findSyncedMessageId(client, {
        recipient,
        subject: lastSend.subject,
        senderId,
        since: enrolledAt,
      })
    : undefined;
};
