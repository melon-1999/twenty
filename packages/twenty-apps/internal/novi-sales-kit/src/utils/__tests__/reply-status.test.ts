import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { refreshReplyStatus } from '../reply-status';
import {
  createFakeRecordClient,
  idsInFilter,
} from './create-fake-record-client';

const NOW = new Date('2026-12-20T12:00:00.000Z');

const buildDeal = (index: number, replyStatus: string | null) => ({
  id: `deal-${index}`,
  name: `Deal ${index}`,
  ownerId: null,
  pointOfContactId: `person-${index}`,
  replyStatus,
  dealStatus: 'OPEN',
});

const buildParticipant = (personId: string, role: string, minute: number) => ({
  personId,
  role,
  message: {
    messageThreadId: `thread-${personId}`,
    receivedAt: new Date(NOW.getTime() - minute * 60_000).toISOString(),
  },
});

describe('refreshReplyStatus', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should see a newest message that lies beyond 2000 others', async () => {
    const { client, mutations } = createFakeRecordClient({
      records: {
        opportunities: () => [buildDeal(0, 'AWAITING_REPLY')],
        messageParticipants: () => [
          ...Array.from({ length: 2500 }, (_, index) =>
            buildParticipant('person-0', 'FROM', 3000 - index),
          ),
          buildParticipant('person-0', 'TO', 1),
        ],
      },
    });

    expect(await refreshReplyStatus(client, NOW)).toBe(1);
    expect(mutations.map(({ args }) => args)).toEqual([
      { id: 'deal-0', data: { replyStatus: null } },
    ]);
  });

  it('should ask for the newest messages first, for few people at a time', async () => {
    const { client, queries } = createFakeRecordClient({
      records: {
        opportunities: () =>
          Array.from({ length: 60 }, (_, index) => buildDeal(index, null)),
      },
    });

    await refreshReplyStatus(client, NOW);

    const messageQueries = queries.filter(
      ({ name }) => name === 'messageParticipants',
    );

    expect(
      messageQueries.map(
        ({ args }) => idsInFilter(args.filter, 'personId').length,
      ),
    ).toEqual([25, 25, 10]);
    expect(messageQueries[0].args.orderBy).toEqual([
      { message: { receivedAt: 'DescNullsLast' } },
    ]);
  });

  it('should neither set nor clear the status when messages are truncated', async () => {
    const { client, mutations } = createFakeRecordClient({
      records: {
        opportunities: () => [
          buildDeal(0, 'AWAITING_REPLY'),
          buildDeal(1, null),
        ],
        messageParticipants: ({ after }) =>
          after ? [] : [buildParticipant('person-1', 'FROM', 1)],
      },
      endless: ['messageParticipants'],
    });

    expect(await refreshReplyStatus(client, NOW)).toBe(0);
    expect(mutations).toEqual([]);
  });
});
