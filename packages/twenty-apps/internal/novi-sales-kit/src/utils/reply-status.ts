import { REPLY_STATUS } from '../fields/opportunity-reply-status.field';
import { NOTIFICATION_KIND } from '../objects/sales-notification.object';
import { DEAL_STATUS } from './opportunity-stages';
import { fetchAllPages, fetchAllPagesWithMeta } from './next-activity';
import { createNotification } from './notifications';
import { type RecordClient } from './record-client';

export const REPLY_WINDOW_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;
const PERSON_CHUNK_SIZE = 25;

export type ContactMessage = {
  personId: string;
  role: string | null;
  messageThreadId: string | null;
  receivedAt: string | null;
};

// A person waits for a reply when they sent the newest message of a thread.
// Their own outgoing copies count too, because the person is also a
// recipient of our answers.
export const findPeopleAwaitingReply = (
  messages: ContactMessage[],
): Set<string> => {
  const latestByPersonThread = new Map<string, ContactMessage>();

  for (const message of messages) {
    if (!message.messageThreadId || !message.receivedAt) {
      continue;
    }

    const key = `${message.personId}:${message.messageThreadId}`;
    const latest = latestByPersonThread.get(key);

    const isNewer =
      !latest ||
      (latest.receivedAt ?? '') < message.receivedAt ||
      (latest.receivedAt === message.receivedAt && message.role !== 'FROM');

    if (isNewer) {
      latestByPersonThread.set(key, message);
    }
  }

  const waiting = new Set<string>();

  for (const message of latestByPersonThread.values()) {
    if (message.role === 'FROM') {
      waiting.add(message.personId);
    }
  }

  return waiting;
};

type DealNode = {
  id: string;
  name: string | null;
  ownerId: string | null;
  pointOfContactId: string | null;
  replyStatus: string | null;
  dealStatus: string | null;
};

type ParticipantNode = {
  personId: string | null;
  role: string | null;
  message?: {
    messageThreadId?: string | null;
    receivedAt?: string | null;
  } | null;
};

const fetchContactMessages = async (
  client: RecordClient,
  personIds: string[],
  since: Date,
): Promise<{
  messages: ContactMessage[];
  incompletePersonIds: Set<string>;
}> => {
  const messages: ContactMessage[] = [];
  const incompletePersonIds = new Set<string>();

  for (let start = 0; start < personIds.length; start += PERSON_CHUNK_SIZE) {
    const chunk = personIds.slice(start, start + PERSON_CHUNK_SIZE);
    const { items: participants, truncated } =
      await fetchAllPagesWithMeta<ParticipantNode>(
        client,
        'messageParticipants',
        {
          and: [
            { personId: { in: chunk } },
            { message: { receivedAt: { gte: since.toISOString() } } },
          ],
        },
        {
          personId: true,
          role: true,
          message: { messageThreadId: true, receivedAt: true },
        },
        { orderBy: [{ message: { receivedAt: 'DescNullsLast' } }] },
      );

    if (truncated) {
      chunk.forEach((personId) => incompletePersonIds.add(personId));
      continue;
    }

    for (const participant of participants) {
      if (participant.personId) {
        messages.push({
          personId: participant.personId,
          role: participant.role,
          messageThreadId: participant.message?.messageThreadId ?? null,
          receivedAt: participant.message?.receivedAt ?? null,
        });
      }
    }
  }

  return { messages, incompletePersonIds };
};

export const refreshReplyStatus = async (
  client: RecordClient,
  now: Date,
): Promise<number> => {
  const deals = await fetchAllPages<DealNode>(
    client,
    'opportunities',
    {
      or: [
        { dealStatus: { eq: DEAL_STATUS.OPEN } },
        { replyStatus: { is: 'NOT_NULL' } },
      ],
    },
    {
      id: true,
      name: true,
      ownerId: true,
      pointOfContactId: true,
      replyStatus: true,
      dealStatus: true,
    },
  );
  const personIds = [
    ...new Set(
      deals.flatMap((deal) =>
        deal.pointOfContactId ? [deal.pointOfContactId] : [],
      ),
    ),
  ];
  const { messages, incompletePersonIds } = await fetchContactMessages(
    client,
    personIds,
    new Date(now.getTime() - REPLY_WINDOW_DAYS * DAY_MS),
  );
  const waiting = findPeopleAwaitingReply(messages);
  let changed = 0;

  for (const deal of deals) {
    if (
      deal.dealStatus === DEAL_STATUS.OPEN &&
      deal.pointOfContactId &&
      incompletePersonIds.has(deal.pointOfContactId)
    ) {
      continue;
    }

    const replyStatus =
      deal.dealStatus === DEAL_STATUS.OPEN &&
      deal.pointOfContactId &&
      waiting.has(deal.pointOfContactId)
        ? REPLY_STATUS.AWAITING_REPLY
        : null;

    if ((deal.replyStatus || null) === replyStatus) {
      continue;
    }

    await client.mutation({
      updateOpportunity: {
        __args: { id: deal.id, data: { replyStatus } },
        id: true,
      },
    });
    changed++;

    if (replyStatus && deal.ownerId) {
      await createNotification(client, {
        recipientId: deal.ownerId,
        kind: NOTIFICATION_KIND.REPLY_EXPECTED,
        title: `Antwort erwartet: ${deal.name ?? 'Deal'}`,
        body: 'Der Ansprechpartner hat zuletzt geschrieben.',
        recordObject: 'opportunity',
        recordId: deal.id,
      });
    }
  }

  return changed;
};
