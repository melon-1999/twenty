import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFakeRecordClient } from '../../utils/__tests__/create-fake-record-client';
import backfillOpportunityForecast from '../backfill-opportunity-forecast';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => mocks.client,
}));

const buildDeals = (count: number, stage: string) =>
  Array.from({ length: count }, (_, index) => ({
    id: `${stage}-${index}`,
    stage,
    probability: null,
    amount: null,
    weightedAmount: null,
  }));

const runBackfill = () =>
  (backfillOpportunityForecast.config.handler as () => Promise<void>)();

describe('backfillOpportunityForecast', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('reaches deals behind a page of stages without a default', async () => {
    const { client, queries, mutations } = createFakeRecordClient({
      records: {
        opportunities: () => [
          ...buildDeals(250, 'UNKNOWN'),
          ...buildDeals(1, 'NEW'),
        ],
      },
    });

    mocks.client = client;
    await runBackfill();

    expect(queries[0].args.filter).toEqual({ probability: { is: 'NULL' } });
    expect(mutations).toEqual([
      {
        name: 'updateOpportunity',
        args: { id: 'NEW-0', data: { probability: expect.any(Number) } },
      },
    ]);
  });

  it('stops with a warning before the function times out', async () => {
    vi.useFakeTimers();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { client, mutations } = createFakeRecordClient({
      records: { opportunities: () => buildDeals(200, 'NEW') },
      onMutation: () => vi.advanceTimersByTime(1_000),
    });

    mocks.client = client;
    await runBackfill();

    expect(mutations.length).toBeGreaterThan(0);
    expect(mutations.length).toBeLessThan(120);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(`${200 - mutations.length} deals wait`),
    );
  });
});
