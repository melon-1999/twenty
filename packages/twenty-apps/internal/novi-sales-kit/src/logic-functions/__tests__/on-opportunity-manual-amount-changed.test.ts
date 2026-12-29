import { beforeEach, describe, expect, it, vi } from 'vitest';
import onOpportunityManualAmountChanged from '../on-opportunity-manual-amount-changed';

const { recomputeMock } = vi.hoisted(() => ({ recomputeMock: vi.fn() }));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineLogicFunction: (config: unknown) => config,
}));

vi.mock('../../utils/record-client', () => ({
  createApplicationRecordClient: () => 'application-client',
}));

vi.mock('../../utils/recompute-line-items', () => ({
  recomputeOpportunityLineItems: recomputeMock,
}));

const { handler } = onOpportunityManualAmountChanged as unknown as {
  handler: (batch: object) => Promise<void>;
};

const change = (recordId: string, before: unknown, after: unknown) => ({
  recordId,
  properties: {
    before: { isAmountManual: before },
    after: { isAmountManual: after },
  },
});

describe('on-opportunity-manual-amount-changed', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('recomputes only deals whose manual amount was switched off', async () => {
    await handler({
      events: [
        change('switched-off', true, false),
        change('cleared', true, null),
        change('switched-on', false, true),
        change('never-on', null, false),
      ],
    });

    expect(recomputeMock.mock.calls).toEqual([
      ['application-client', 'switched-off'],
      ['application-client', 'cleared'],
    ]);
  });
});
