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
  deal: object = {},
) =>
  createInMemoryRecordClient({
    opportunities: [{ id: 'deal', lineItemsTotal, ...deal }],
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

  it('excludes optional line items from lineItemsTotal and amount', async () => {
    const { client, store } = createInMemoryRecordClient({
      opportunities: [{ id: 'deal', amount: null, lineItemsTotal: null }],
      lineItems: [
        {
          id: 'item-1',
          opportunityId: 'deal',
          name: 'Therapieliege',
          quantity: 1,
          unitPrice: euro(2500),
          isOptional: false,
        },
        {
          id: 'item-2',
          opportunityId: 'deal',
          name: 'Fußpedal (Optional)',
          quantity: 1,
          unitPrice: euro(180),
          isOptional: true,
        },
      ],
    });

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.lineItems[1].total).toEqual(euro(180));
    expect(store.opportunities[0]).toMatchObject({
      lineItemsTotal: euro(2500),
      amount: euro(2500),
    });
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

  it.each([undefined, null, false])(
    'writes the sum to the amount when isAmountManual is %s',
    async (isAmountManual) => {
      const { client, store, mutations } = setUp([euro(5), euro(6)], null, {
        amount: euro(100),
        isAmountManual,
      });

      await recomputeOpportunityLineItems(client, 'deal');

      expect(store.opportunities[0]).toMatchObject({
        amount: euro(11),
        lineItemsTotal: euro(11),
      });
      expect(
        mutations.filter(({ name }) => name === 'updateOpportunities'),
      ).toHaveLength(1);
    },
  );

  it('corrects the amount when only the sum was right', async () => {
    const { client, store } = setUp([euro(5)], euro(5), { amount: euro(9) });

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0].amount).toEqual(euro(5));
  });

  it.each([
    ['a manual amount', [euro(5)], { isAmountManual: true }],
    ['a deal without line items', [], {}],
    ['mixed currencies', [euro(5), euro(5, 'CHF')], {}],
  ])('keeps the amount for %s', async (_label, prices, deal) => {
    const { client, store } = setUp(prices, euro(20), {
      amount: euro(100),
      ...deal,
    });

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0].amount).toEqual(euro(100));
  });

  it('keeps an amount that becomes manual during the run', async () => {
    const { client, store, hooks } = setUp([euro(5)], euro(20), {
      amount: euro(20),
      isAmountManual: false,
    });

    hooks.beforeMutation = (name) => {
      if (name === 'updateLineItem') {
        Object.assign(store.opportunities[0], {
          amount: euro(99),
          isAmountManual: true,
        });
      }
    };

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0]).toMatchObject({
      amount: euro(99),
      lineItemsTotal: euro(5),
    });
  });

  it.each([
    ['the last line item is removed', []],
    [
      'only optional line items remain',
      [
        {
          id: 'item',
          opportunityId: 'deal',
          name: 'Option',
          unitPrice: euro(5),
          isOptional: true,
        },
      ],
    ],
  ])('clears a derived amount when %s', async (_label, lineItems) => {
    const { client, store } = createInMemoryRecordClient({
      opportunities: [
        { id: 'deal', amount: euro(20), lineItemsTotal: euro(20) },
      ],
      lineItems,
    });

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0]).toMatchObject({
      amount: null,
      lineItemsTotal: null,
    });
  });

  it('keeps a manual amount that equals the removed total', async () => {
    const { client, store } = setUp([], euro(20), {
      amount: euro(20),
      isAmountManual: true,
    });

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0].amount).toEqual(euro(20));
  });

  it('rounds every line to the cent like the quote PDF', async () => {
    const { client, store } = setUp([euro(0.335), euro(0.335), euro(0.335)]);

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.lineItems[0].total).toEqual(euro(0.34));
    expect(store.opportunities[0].amount).toEqual(euro(1.02));
  });

  it('keeps the amount while no line item has a price', async () => {
    const { client, store } = createInMemoryRecordClient({
      opportunities: [{ id: 'deal', amount: euro(100) }],
      lineItems: [{ id: 'item', opportunityId: 'deal', name: 'Liege' }],
    });

    await recomputeOpportunityLineItems(client, 'deal');

    expect(store.opportunities[0].amount).toEqual(euro(100));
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
