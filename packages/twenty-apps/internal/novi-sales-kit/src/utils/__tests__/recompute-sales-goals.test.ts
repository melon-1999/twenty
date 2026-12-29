import { beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../../logic-functions/on-opportunity-changed-goals';
import {
  countsTowardsGoal,
  getGoalPeriod,
  recomputeAllSalesGoals,
} from '../recompute-sales-goals';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineLogicFunction: ({ handler }: { handler: unknown }) => handler,
}));
vi.mock('../record-client', () => ({
  createApplicationRecordClient: () => mocks.client,
}));

const euro = (amount: number, currencyCode = 'EUR') => ({
  amountMicros: amount * 1_000_000,
  currencyCode,
});

const JANUARY = {
  id: 'january',
  startDate: '2026-01-01',
  endDate: '2026-01-31',
  ownerId: null as string | null,
  targetAmount: euro(100),
};

const wonDeal = (overrides: object = {}) => ({
  id: 'deal',
  dealStatus: 'WON',
  closeDate: '2026-01-15T10:00:00.000Z',
  ownerId: 'anna',
  amount: euro(50),
  ...overrides,
});

describe('goal period', () => {
  it('starts and ends at midnight in Berlin, across daylight saving', () => {
    expect(
      getGoalPeriod({ startDate: '2026-03-01', endDate: '2026-03-31' }),
    ).toEqual({
      startsAt: new Date('2026-02-28T23:00:00.000Z'),
      endsBefore: new Date('2026-03-31T22:00:00.000Z'),
    });
  });

  it.each([
    ['2025-12-31T22:59:59.000Z', false],
    ['2025-12-31T23:30:00.000Z', true],
    ['2026-01-31T22:59:59.999Z', true],
    ['2026-01-31T23:00:00.000Z', false],
  ])('counts a deal closed at %s: %s', (closeDate, expected) => {
    expect(countsTowardsGoal(JANUARY, { closeDate })).toBe(expected);
  });
});

describe('recomputeAllSalesGoals', () => {
  it('counts every deal and every goal beyond the old limits', async () => {
    const { client, store } = createInMemoryRecordClient({
      opportunities: Array.from({ length: 5100 }, (_, index) =>
        wonDeal({ id: `deal-${index}`, amount: euro(1) }),
      ),
      salesGoals: Array.from({ length: 250 }, (_, index) => ({
        ...JANUARY,
        id: `goal-${index}`,
      })),
    });

    await recomputeAllSalesGoals(client);

    expect(
      store.salesGoals.every(
        ({ achievedAmount }) =>
          (achievedAmount as { amountMicros: number }).amountMicros ===
          5100 * 1_000_000,
      ),
    ).toBe(true);
  }, 20_000);

  it('leaves out other currencies and follows a changed goal currency', async () => {
    const { client, store } = createInMemoryRecordClient({
      opportunities: [wonDeal({ amount: euro(50, 'USD') })],
      salesGoals: [
        { ...JANUARY, achievedAmount: euro(0, 'CHF'), progressPercent: 0 },
      ],
    });

    await recomputeAllSalesGoals(client);

    expect(store.salesGoals[0].achievedAmount).toEqual(euro(0));
  });
});

describe('a changed deal', () => {
  let memory: ReturnType<typeof createInMemoryRecordClient>;
  const run = (properties: object) =>
    (handler as unknown as (batch: object) => Promise<void>)({
      events: [{ recordId: 'deal', properties }],
    });
  const updatedGoalIds = () =>
    memory.mutations.map(({ args }) => args.id).sort();

  beforeEach(() => {
    memory = createInMemoryRecordClient({
      opportunities: [wonDeal()],
      salesGoals: [
        JANUARY,
        { ...JANUARY, id: 'january-anna', ownerId: 'anna' },
        { ...JANUARY, id: 'january-ben', ownerId: 'ben' },
        {
          ...JANUARY,
          id: 'february',
          startDate: '2026-02-01',
          endDate: '2026-02-28',
        },
      ],
    });
    mocks.client = memory.client;
  });

  it('recomputes only goals of its period and owner', async () => {
    await run({ before: wonDeal({ dealStatus: 'OPEN' }), after: wonDeal() });

    expect(updatedGoalIds()).toEqual(['january', 'january-anna']);
  });

  it('recomputes the goals it left as well', async () => {
    await run({ before: wonDeal({ ownerId: 'ben' }), after: wonDeal() });

    expect(updatedGoalIds()).toEqual([
      'january',
      'january-anna',
      'january-ben',
    ]);
  });

  it('recomputes when a won deal is deleted', async () => {
    await run({
      before: wonDeal(),
      after: wonDeal({ deletedAt: '2026-01-20T00:00:00.000Z' }),
    });

    expect(updatedGoalIds()).toEqual(['january', 'january-anna']);
  });

  it.each([
    [
      'open deals',
      {
        before: wonDeal({ dealStatus: 'OPEN' }),
        after: wonDeal({ dealStatus: 'LOST' }),
      },
    ],
    ['other fields', { before: wonDeal(), after: wonDeal({ score: 5 }) }],
  ])('reads no goals for changes of %s', async (_label, properties) => {
    await run(properties);

    expect(memory.queries).toEqual([]);
  });
});
