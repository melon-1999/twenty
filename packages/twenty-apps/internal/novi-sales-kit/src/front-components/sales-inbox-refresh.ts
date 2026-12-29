import {
  type InboxMessage,
  type InboxThread,
} from '../utils/build-inbox-threads';
import { type ThreadState } from '../utils/inbox-thread-state';

const INCOMING = 'INCOMING';

export type LoadedMessages = {
  messages: InboxMessage[];
  endCursor: string | null;
};

// Keeps the older emails a member has paged in, but drops emails that are
// missing from the time span the refreshed page covers: those were deleted.
export const mergeRefreshedMessages = (
  current: LoadedMessages,
  refreshed: LoadedMessages,
): LoadedMessages => {
  const refreshedIds = new Set(refreshed.messages.map(({ id }) => id));
  const hasOverlap = current.messages.some(({ id }) => refreshedIds.has(id));

  // Without an overlap there may be a gap that only paging can fill.
  if (refreshed.endCursor === null || !hasOverlap) {
    return refreshed;
  }

  const oldestRefreshedAt =
    refreshed.messages[refreshed.messages.length - 1].receivedAt ?? '';
  const olderMessages = current.messages.filter(
    ({ id, receivedAt }) =>
      !refreshedIds.has(id) && (receivedAt ?? '') <= oldestRefreshedAt,
  );

  return olderMessages.length === 0
    ? refreshed
    : {
        messages: [...refreshed.messages, ...olderMessages],
        endCursor: current.endCursor,
      };
};

const hasIncomingSinceArchived = (
  thread: InboxThread,
  { readAt }: ThreadState,
): boolean => {
  // Only a thread that ended with an own email is archived without a read
  // time, so a last email from the contact came in afterwards.
  if (!readAt) {
    return thread.isLastIncoming;
  }

  const readTime = new Date(readAt).getTime();

  return thread.messages.some(
    ({ direction, receivedAt }) =>
      direction === INCOMING &&
      receivedAt !== null &&
      new Date(receivedAt).getTime() > readTime,
  );
};

export const isReturnedFromArchive = (
  thread: InboxThread,
  state: ThreadState | undefined,
): boolean =>
  state?.isArchived === true && hasIncomingSinceArchived(thread, state);

export const surfaceReturnedThreads = (
  threads: InboxThread[],
  statesByThreadId: Record<string, ThreadState>,
): Record<string, ThreadState> => ({
  ...statesByThreadId,
  ...Object.fromEntries(
    threads
      .filter((thread) =>
        isReturnedFromArchive(thread, statesByThreadId[thread.id]),
      )
      .map((thread) => [
        thread.id,
        { ...statesByThreadId[thread.id], isArchived: false },
      ]),
  ),
});

// The archive time is kept as the time of the last email seen, so an email
// that came in unseen before archiving still brings the thread back.
export const buildArchiveData = (
  thread: InboxThread,
): Pick<ThreadState, 'isArchived' | 'readAt'> => ({
  isArchived: true,
  readAt: thread.lastReceivedAt ?? new Date().toISOString(),
});
