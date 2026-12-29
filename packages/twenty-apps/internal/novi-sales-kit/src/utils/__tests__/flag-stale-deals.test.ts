import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flagStaleDeals } from '../flag-stale-deals';
import { createFakeRecordClient } from './create-fake-record-client';

const NOW = new Date('2026-12-20T12:00:00.000Z');

const daysAgo = (days: number): string =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

const DEAL = {
  id: 'deal',
  name: 'Praxis Nord',
  stage: 'MEETING',
  ownerId: 'owner',
  pointOfContactId: 'person',
  createdAt: daysAgo(90),
  stageChangedAt: daysAgo(20) as string | null,
  updatedAt: daysAgo(0),
};

const flag = async (
  records: Record<string, unknown[]>,
  deal: Partial<typeof DEAL> = {},
  endless: string[] = [],
  now = NOW,
) => {
  const { client, mutations } = createFakeRecordClient({
    records: {
      opportunities: () => [{ ...DEAL, ...deal }],
      ...Object.fromEntries(
        Object.entries(records).map(([name, nodes]) => [name, () => nodes]),
      ),
    },
    endless,
  });

  return { flagged: await flagStaleDeals(client, now), mutations };
};

describe('flagStaleDeals', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should flag an inactive deal even though a job just updated it', async () => {
    const { flagged, mutations } = await flag({});

    expect(flagged).toBe(1);
    expect(mutations.map(({ name }) => name)).toEqual([
      'createTask',
      'createTaskTarget',
      'updateOpportunity',
    ]);
  });

  it.each([
    ['winter', '2026-12-20T05:00:00.000Z', '2026-12-20T22:59:00.000Z'],
    ['summer', '2027-07-20T05:00:00.000Z', '2027-07-20T21:59:00.000Z'],
    [
      'the hour before midnight UTC',
      '2026-12-20T23:30:00.000Z',
      '2026-12-21T22:59:00.000Z',
    ],
  ])(
    'should make the task due at the end of the German day in %s',
    async (_, now, dueAt) => {
      const { mutations } = await flag({}, {}, [], new Date(now));

      expect(mutations[0].args.data).toMatchObject({ status: 'TODO', dueAt });
    },
  );

  it('should not flag a deal that changed its stage recently', async () => {
    expect((await flag({}, { stageChangedAt: daysAgo(3) })).flagged).toBe(0);
  });

  it('should count from the creation when the stage never changed', async () => {
    expect(
      (await flag({}, { stageChangedAt: null, createdAt: daysAgo(2) })).flagged,
    ).toBe(0);
    expect((await flag({}, { stageChangedAt: null })).flagged).toBe(1);
  });

  it.each([
    [
      'task',
      {
        taskTargets: [
          { targetOpportunityId: 'deal', task: { updatedAt: daysAgo(2) } },
        ],
      },
    ],
    [
      'note',
      {
        noteTargets: [
          { targetOpportunityId: 'deal', note: { updatedAt: daysAgo(2) } },
        ],
      },
    ],
    [
      'message with the contact',
      {
        messageParticipants: [
          { personId: 'person', message: { receivedAt: daysAgo(2) } },
        ],
      },
    ],
    [
      'message in a linked thread',
      {
        messageThreadTargets: [
          { targetOpportunityId: 'deal', messageThreadId: 'thread' },
        ],
        messages: [{ messageThreadId: 'thread', receivedAt: daysAgo(2) }],
      },
    ],
  ])('should not flag a deal with a recent %s', async (_, records) => {
    const { flagged, mutations } = await flag(records);

    expect(flagged).toBe(0);
    expect(mutations).toEqual([]);
  });

  it('should flag a deal whose last activity is too old', async () => {
    const { flagged } = await flag({
      taskTargets: [
        { targetOpportunityId: 'deal', task: { updatedAt: daysAgo(15) } },
      ],
    });

    expect(flagged).toBe(1);
  });

  it('should not flag a deal whose activities could not all be read', async () => {
    const { flagged, mutations } = await flag({}, {}, ['noteTargets']);

    expect(flagged).toBe(0);
    expect(mutations).toEqual([]);
  });
});
