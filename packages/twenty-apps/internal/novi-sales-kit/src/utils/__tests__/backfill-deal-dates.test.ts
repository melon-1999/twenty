import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { backfillDealDates } from '../backfill-deal-dates';
import {
  createFakeRecordClient,
  idsInFilter,
} from './create-fake-record-client';

const DUE_AT = '2099-01-01T09:00:00.000Z';

const buildDeals = (count: number, overrides: Record<string, unknown> = {}) =>
  Array.from({ length: count }, (_, index) => ({
    id: `deal-${index}`,
    updatedAt: '2026-01-01T00:00:00.000Z',
    stageChangedAt: '2026-01-01T00:00:00.000Z',
    nextActivityAt: DUE_AT,
    dealStatus: 'OPEN',
    activityStatus: 'PLANNED',
    ...overrides,
  }));

const buildTargets = (opportunityIds: string[], countPerDeal: number) =>
  opportunityIds.flatMap((targetOpportunityId) =>
    Array.from({ length: countPerDeal }, (_, index) => ({
      targetOpportunityId,
      task:
        index === countPerDeal - 1
          ? { status: 'TODO', dueAt: DUE_AT }
          : { status: 'DONE', dueAt: '2025-01-01T09:00:00.000Z' },
    })),
  );

describe('backfillDealDates', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should keep the next activity when there are far more than 2000 task targets', async () => {
    const { client, mutations, queries } = createFakeRecordClient({
      records: {
        opportunities: () => buildDeals(120),
        taskTargets: ({ filter }) =>
          buildTargets(idsInFilter(filter, 'targetOpportunityId'), 60),
      },
    });

    await backfillDealDates(client);

    expect(mutations).toEqual([]);
    expect(
      queries
        .filter(({ name }) => name === 'taskTargets')
        .every(
          ({ args }) =>
            idsInFilter(args.filter, 'targetOpportunityId').length <= 50,
        ),
    ).toBe(true);
  });

  it('should write nothing when the task targets are truncated', async () => {
    const { client, mutations } = createFakeRecordClient({
      records: { opportunities: () => buildDeals(3), taskTargets: () => [] },
      endless: ['taskTargets'],
    });

    await backfillDealDates(client);

    expect(mutations).toEqual([]);
  });

  it('should clear the next activity of a deal without an open task', async () => {
    const { client, mutations } = createFakeRecordClient({
      records: { opportunities: () => buildDeals(1), taskTargets: () => [] },
    });

    await backfillDealDates(client);

    expect(mutations.map(({ args }) => args)).toEqual([
      { id: 'deal-0', data: { nextActivityAt: null, activityStatus: 'NONE' } },
    ]);
  });

  it('should fill missing dates', async () => {
    const { client, mutations } = createFakeRecordClient({
      records: {
        opportunities: () =>
          buildDeals(1, {
            stageChangedAt: null,
            nextActivityAt: null,
            activityStatus: null,
          }),
        taskTargets: () => buildTargets(['deal-0'], 2),
      },
    });

    await backfillDealDates(client);

    expect(mutations.map(({ args }) => args.data)).toEqual([
      {
        nextActivityAt: DUE_AT,
        activityStatus: 'PLANNED',
        stageChangedAt: '2026-01-01T00:00:00.000Z',
      },
    ]);
  });
});
