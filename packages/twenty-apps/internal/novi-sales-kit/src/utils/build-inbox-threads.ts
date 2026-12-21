export type InboxParticipant = {
  role: string | null;
  handle: string | null;
  displayName: string | null;
  personId: string | null;
  workspaceMemberId: string | null;
  companyId: string | null;
};

export type InboxMessage = {
  id: string;
  subject: string | null;
  text: string | null;
  receivedAt: string | null;
  headerMessageId: string | null;
  messageThreadId: string | null;
  direction: string | null;
  participants: InboxParticipant[];
};

export type InboxThread = {
  id: string;
  subject: string;
  lastReceivedAt: string | null;
  isLastIncoming: boolean;
  snippet: string;
  messages: InboxMessage[];
  contact: InboxParticipant | null;
};

const SNIPPET_LENGTH = 120;
const INCOMING = 'INCOMING';

// The contact is the other side of the last message: its sender when it
// came in, its first recipient when it went out.
const findContact = (message: InboxMessage): InboxParticipant | null => {
  const isIncoming = message.direction === INCOMING;
  const onOtherSide = message.participants.filter(
    (participant) => (participant.role === 'FROM') === isIncoming,
  );
  const outsiders = onOtherSide.filter(
    (participant) => participant.workspaceMemberId === null,
  );
  const candidates = outsiders.length > 0 ? outsiders : onOtherSide;

  return (
    candidates.find((participant) => participant.personId !== null) ??
    candidates[0] ??
    null
  );
};

export const buildInboxThreads = (messages: InboxMessage[]): InboxThread[] => {
  const messagesByThreadId = new Map<string, InboxMessage[]>();

  for (const message of messages) {
    const threadId = message.messageThreadId;

    if (threadId !== null) {
      messagesByThreadId.set(threadId, [
        ...(messagesByThreadId.get(threadId) ?? []),
        message,
      ]);
    }
  }

  return [...messagesByThreadId.entries()]
    .map(([id, threadMessages]) => {
      const sortedMessages = [...threadMessages].sort((a, b) =>
        (a.receivedAt ?? '').localeCompare(b.receivedAt ?? ''),
      );
      const lastMessage = sortedMessages[sortedMessages.length - 1];

      return {
        id,
        subject: sortedMessages[0].subject ?? '',
        lastReceivedAt: lastMessage.receivedAt,
        isLastIncoming: lastMessage.direction === INCOMING,
        snippet: (lastMessage.text ?? '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, SNIPPET_LENGTH),
        messages: sortedMessages,
        contact: findContact(lastMessage),
      };
    })
    .sort((a, b) =>
      (b.lastReceivedAt ?? '').localeCompare(a.lastReceivedAt ?? ''),
    );
};

export type NoReplyRange = '0-3' | '4-7' | '8-30';

export const NO_REPLY_RANGES: NoReplyRange[] = ['0-3', '4-7', '8-30'];

const DAY_MS = 24 * 60 * 60 * 1000;

export const isWaitingForContactReply = (
  thread: InboxThread,
  range: NoReplyRange,
  now: Date,
): boolean => {
  if (thread.isLastIncoming || thread.lastReceivedAt === null) {
    return false;
  }

  const days = Math.floor(
    (now.getTime() - new Date(thread.lastReceivedAt).getTime()) / DAY_MS,
  );
  const [minimumDays, maximumDays] = range.split('-').map(Number);

  return days >= minimumDays && days <= maximumDays;
};
