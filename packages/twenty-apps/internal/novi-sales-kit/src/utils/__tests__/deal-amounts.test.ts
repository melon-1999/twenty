import { describe, expect, it } from 'vitest';
import { recomputeOpportunityLineItems } from '../recompute-line-items';
import { syncOneOpportunityForecast } from '../sync-opportunity-forecast';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const euro = (amount: number, currencyCode: string | null = 'EUR') => ({
  amountMicros: amount * 1_000_000,
  currencyCode,
});

const setUp = (
  prices: ReturnType<typeof euro>[],
  lineItemsTotal: ReturnType<typeof euro> | null = null,
) =>
  createInMemoryRecordClient({
    opportunities: [{ id: 'deal', lineItemsTotal }],
    lineItems: prices.map((unitPrice, index) => ({
      id: `item-${index}`,
      opportunityId: 'deal',
      name: 'Position',
      quantity: 1,
      unitPrice,
    })),
  });

describe('recomputeOpportunityLineItems', () => {
  it('sums more than 200 line items', async () => {
    const { client, store } = setUp(Array.from({ length: 450 }, () => euro(1)));

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0].lineItemsTotal).toEqual(euro(450));
  });

  it('follows a change of the currency alone', async () => {
    const { client, store } = setUp([euro(5, 'CHF')], euro(5));

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0].lineItemsTotal).toEqual(euro(5, 'CHF'));
  });

  it('shows no sum for mixed currencies', async () => {
    const { client, store } = setUp([euro(5), euro(5, 'CHF')], euro(10));

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0].lineItemsTotal).toBeNull();
  });

  it.each([
    ['one currency', [euro(5), euro(6)]],
    ['mixed currencies', [euro(5), euro(5, 'CHF')]],
    ['a price without currency', [euro(5, null)]],
  ])('writes nothing on the second run with %s', async (_label, prices) => {
    const { client, mutations } = setUp(prices);

    await recomputeOpportunityLineItems(client, 'deal');
    mutations.length = 0;
    await recomputeOpportunityLineItems(client, 'deal');

    expect(mutations).toEqual([]);
  });
});

describe('syncOneOpportunityForecast', () => {
  const deal = {
    id: 'deal',
    stage: 'PROPOSAL',
    probability: 50,
    amount: euro(10, 'CHF'),
  };

  it('follows a change of the currency alone', async () => {
    const { client, store } = createInMemoryRecordClient({
      opportunities: [{ id: 'deal' }],
    });

    await syncOneOpportunityForecast(
      client,
      { ...deal, weightedAmount: euro(5) },
      false,
    );

    expect(store.opportunities[0].weightedAmount).toEqual(euro(5, 'CHF'));
  });

  it('writes nothing when amount and currency are right', async () => {
    const { client, mutations } = createInMemoryRecordClient({
      opportunities: [{ id: 'deal' }],
    });

    await syncOneOpportunityForecast(
      client,
      { ...deal, weightedAmount: euro(5, 'CHF') },
      false,
    );

    expect(mutations).toEqual([]);
  });
});
