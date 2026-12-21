import { type InboxThread } from './build-inbox-threads';

export type ThreadState = {
  id: string;
  messageThreadId: string;
  isArchived: boolean | null;
  label: string | null;
  readAt: string | null;
};

export type InboxFolder = 'inbox' | 'sent' | 'archive';

export const INBOX_FOLDERS: InboxFolder[] = ['inbox', 'sent', 'archive'];

const OUTGOING = 'OUTGOING';

// New mail after the last look makes a thread unread again.
export const isThreadUnread = (
  thread: InboxThread,
  state: ThreadState | undefined,
): boolean =>
  thread.isLastIncoming &&
  (!state?.readAt ||
    (thread.lastReceivedAt !== null && state.readAt < thread.lastReceivedAt));

export const isInFolder = (
  thread: InboxThread,
  state: ThreadState | undefined,
  folder: InboxFolder,
): boolean => {
  const isArchived = state?.isArchived === true;

  if (folder === 'archive') {
    return isArchived;
  }

  if (folder === 'sent') {
    return thread.messages.some((message) => message.direction === OUTGOING);
  }

  return !isArchived;
};

export const collectLabels = (states: ThreadState[]): string[] =>
  [
    ...new Set(
      states.flatMap((state) =>
        state.label?.trim() ? [state.label.trim()] : [],
      ),
    ),
  ].sort((a, b) => a.localeCompare(b));
