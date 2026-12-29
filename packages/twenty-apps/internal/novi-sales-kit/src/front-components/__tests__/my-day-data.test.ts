import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeRecordClient } from '../../utils/__tests__/create-fake-record-client';
import { createInMemoryRecordClient } from '../../utils/__tests__/create-in-memory-record-client';
import {
  fetchMyDay,
  getQuoteExpiry,
  isOverdue,
  markTaskDone,
} from '../my-day-data';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => mocks.client,
}));

const NOW = new Date(2026, 0, 10, 15, 0);

const setRecords = (
  records: Parameters<typeof createFakeRecordClient>[0]['records'],
) => {
  const fake = createFakeRecordClient({ records });

  mocks.client = fake.client;

  return fake;
};

describe('fetchMyDay', () => {
  beforeEach(() => {
    setRecords({});
  });

  it('asks for open tasks of the member due before tomorrow', async () => {
    const { queries } = setRecords({});

    await fetchMyDay('member', NOW);

    const filter = JSON.stringify(
      queries.find(({ name }) => name === 'tasks')?.args,
    );

    expect(filter).toContain('{"assigneeId":{"eq":"member"}}');
    expect(filter).toContain('{"status":{"neq":"DONE"}}');
    expect(filter).toContain(
      `{"dueAt":{"lt":"${new Date(2026, 0, 11).toISOString()}"}}`,
    );
  });

  it('looks for the reply status the app sets', async () => {
    const { queries } = setRecords({});

    await fetchMyDay('member', NOW);

    expect(JSON.stringify(queries)).toContain(
      '{"replyStatus":{"eq":"AWAITING_REPLY"}}',
    );
  });

  it('mixes new leads and new deals, newest first', async () => {
    setRecords({
      leads: () => [
        { id: 'lead', name: 'Lead', createdAt: '2026-01-02T00:00:00Z' },
      ],
      opportunities: () => [
        {
          id: 'deal',
          name: 'Deal',
          company: { name: 'Praxis' },
          createdAt: '2026-01-03T00:00:00Z',
        },
      ],
    });

    const { inquiries } = await fetchMyDay('member', NOW);

    expect(inquiries?.records).toMatchObject([
      { id: 'deal', objectNameSingular: 'opportunity', companyName: 'Praxis' },
      { id: 'lead', objectNameSingular: 'lead' },
    ]);
  });

  it('finds own and unowned quotes behind many of other members', async () => {
    const { client } = createInMemoryRecordClient({
      tasks: [],
      opportunities: [],
      leads: [],
      salesNotifications: [],
      quotes: [
        ...Array.from({ length: 450 }, (_, index) => ({
          id: `theirs-${index}`,
          opportunityId: 'theirs',
          opportunity: { ownerId: 'other' },
        })),
        {
          id: 'mine',
          opportunityId: 'mine',
          opportunity: { ownerId: 'member' },
        },
        {
          id: 'unowned',
          opportunityId: 'unowned',
          opportunity: { ownerId: null },
        },
        { id: 'without-deal', opportunityId: null, opportunity: null },
      ].map((quote) => ({ ...quote, status: 'SENT' })),
    });

    mocks.client = client;

    const { quotes } = await fetchMyDay('member', NOW);

    expect(quotes?.records.map(({ id }) => id)).toEqual([
      'mine',
      'unowned',
      'without-deal',
    ]);
    expect(quotes?.isTruncated).toBe(false);
  });

  it.each([
    [1, 1, false],
    [450, 400, true],
  ])(
    'lists only unread notifications and reports a cut list of %i',
    async (unreadCount, expectedCount, isTruncated) => {
      const { client } = createInMemoryRecordClient({
        tasks: [],
        opportunities: [],
        leads: [],
        quotes: [],
        salesNotifications: [
          ...Array.from({ length: 450 }, (_, index) => ({
            id: `read-${index}`,
            recipientId: 'member',
            readAt: '2026-01-01T00:00:00Z',
          })),
          ...Array.from({ length: unreadCount }, (_, index) => ({
            id: `unread-${index}`,
            recipientId: 'member',
            readAt: null,
          })),
        ],
      });

      mocks.client = client;

      const { notifications } = await fetchMyDay('member', NOW);

      expect(notifications?.records).toHaveLength(expectedCount);
      expect(
        notifications?.records.every(({ id }) => id.startsWith('unread')),
      ).toBe(true);
      expect(notifications?.isTruncated).toBe(isTruncated);
    },
  );

  it('keeps the other sections when one cannot be read', async () => {
    setRecords({
      quotes: () => {
        throw new Error('forbidden');
      },
      tasks: () => [{ id: 'task' }],
    });

    const { quotes, tasks } = await fetchMyDay('member', NOW);

    expect(quotes).toBeNull();
    expect(tasks?.records).toHaveLength(1);
  });
});

describe('markTaskDone', () => {
  it('leaves the outcome of the task alone', async () => {
    const { mutations } = setRecords({});

    await markTaskDone('task');

    expect(mutations).toEqual([
      {
        name: 'updateTask',
        args: { id: 'task', data: { status: 'DONE' } },
      },
    ]);
  });
});

describe('dates', () => {
  it('counts a task as overdue from the day after it was due', () => {
    expect(isOverdue(new Date(2026, 0, 10, 8, 0).toISOString(), NOW)).toBe(
      false,
    );
    expect(isOverdue(new Date(2026, 0, 9, 23, 59).toISOString(), NOW)).toBe(
      true,
    );
  });

  it.each([
    ['2026-01-09', 'EXPIRED'],
    ['2026-01-10', 'EXPIRES_SOON'],
    ['2026-01-17', 'EXPIRES_SOON'],
    ['2026-01-18', 'OPEN'],
    [null, 'OPEN'],
  ])('rates a quote valid until %s as %s', (validUntil, expected) => {
    expect(getQuoteExpiry(validUntil, NOW)).toBe(expected);
  });
});
