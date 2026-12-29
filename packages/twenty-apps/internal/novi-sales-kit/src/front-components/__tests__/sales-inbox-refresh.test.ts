import { describe, expect, it } from 'vitest';
import {
  buildInboxThreads,
  type InboxMessage,
} from '../../utils/build-inbox-threads';
import {
  buildArchiveData,
  isReturnedFromArchive,
  mergeRefreshedMessages,
  surfaceReturnedThreads,
} from '../sales-inbox-refresh';

const buildMessage = (day: number, direction = 'INCOMING'): InboxMessage => ({
  id: `message-${day}`,
  subject: 'Subject',
  text: 'Text',
  receivedAt: `2026-01-0${day}T10:00:00.000Z`,
  headerMessageId: null,
  messageThreadId: 'thread',
  direction,
  participants: [],
});

const buildThread = (...messages: InboxMessage[]) =>
  buildInboxThreads(messages)[0];

const buildState = (readAt: string | null, isArchived = true) => ({
  id: 'state',
  messageThreadId: 'thread',
  isArchived,
  label: 'Label',
  readAt,
});

const idsOf = (messages: InboxMessage[]) => messages.map(({ id }) => id);

describe('refreshing the messages', () => {
  it('keeps older emails that were paged in, with their cursor', () => {
    const merged = mergeRefreshedMessages(
      {
        messages: [buildMessage(4), buildMessage(3), buildMessage(1)],
        endCursor: 'after-1',
      },
      { messages: [buildMessage(5), buildMessage(4)], endCursor: 'after-4' },
    );

    expect(idsOf(merged.messages)).toEqual([
      'message-5',
      'message-4',
      'message-3',
      'message-1',
    ]);
    expect(merged.endCursor).toBe('after-1');
  });

  it('drops an email that was deleted within the refreshed span', () => {
    const merged = mergeRefreshedMessages(
      {
        messages: [buildMessage(4), buildMessage(3), buildMessage(1)],
        endCursor: null,
      },
      { messages: [buildMessage(4), buildMessage(2)], endCursor: 'after-2' },
    );

    expect(idsOf(merged.messages)).toEqual([
      'message-4',
      'message-2',
      'message-1',
    ]);
  });

  it.each([
    { name: 'the page holds every email', messages: [4], endCursor: null },
    { name: 'the pages do not overlap', messages: [9, 8], endCursor: 'after' },
  ])('starts over when $name', ({ messages, endCursor }) => {
    const refreshed = {
      messages: messages.map((day) => buildMessage(day)),
      endCursor,
    };

    expect(
      mergeRefreshedMessages(
        { messages: [buildMessage(4), buildMessage(3)], endCursor: 'old' },
        refreshed,
      ),
    ).toBe(refreshed);
  });
});

describe('returning from the archive', () => {
  it('needs an incoming email newer than the archiving', () => {
    const thread = buildThread(buildMessage(2), buildMessage(4));

    expect(
      isReturnedFromArchive(thread, buildState('2026-01-03T00:00:00Z')),
    ).toBe(true);
    expect(
      isReturnedFromArchive(thread, buildState('2026-01-05T00:00:00Z')),
    ).toBe(false);
  });

  it('is not triggered by an own email', () => {
    const thread = buildThread(buildMessage(2), buildMessage(4, 'OUTGOING'));

    expect(
      isReturnedFromArchive(thread, buildState('2026-01-03T00:00:00Z')),
    ).toBe(false);
  });

  it('still happens when an own email followed the reply', () => {
    const thread = buildThread(buildMessage(3), buildMessage(4, 'OUTGOING'));

    expect(
      isReturnedFromArchive(thread, buildState('2026-01-02T00:00:00Z')),
    ).toBe(true);
  });

  it('works for a thread archived without a read time', () => {
    const ownEmail = buildMessage(2, 'OUTGOING');

    expect(isReturnedFromArchive(buildThread(ownEmail), buildState(null))).toBe(
      false,
    );
    expect(
      isReturnedFromArchive(
        buildThread(ownEmail, buildMessage(3)),
        buildState(null),
      ),
    ).toBe(true);
  });

  it('ignores threads that are not archived', () => {
    const thread = buildThread(buildMessage(4));

    expect(isReturnedFromArchive(thread, undefined)).toBe(false);
    expect(isReturnedFromArchive(thread, buildState(null, false))).toBe(false);
  });

  it('keeps the other values of the state', () => {
    expect(
      surfaceReturnedThreads([buildThread(buildMessage(4))], {
        thread: buildState('2026-01-03T00:00:00Z'),
      }),
    ).toEqual({ thread: buildState('2026-01-03T00:00:00Z', false) });
  });

  it('brings back an email that was not on screen when archiving', () => {
    const state = {
      ...buildState(null),
      ...buildArchiveData(buildThread(buildMessage(3))),
    };

    expect(isReturnedFromArchive(buildThread(buildMessage(3)), state)).toBe(
      false,
    );
    expect(
      isReturnedFromArchive(
        buildThread(buildMessage(3), buildMessage(4)),
        state,
      ),
    ).toBe(true);
  });
});
