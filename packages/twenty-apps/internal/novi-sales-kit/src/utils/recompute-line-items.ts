import { computeLineItemTotalMicros } from './compute-line-item-total-micros';
import { isSameMoney } from './is-same-money';
import { type Money, toMicros } from './money';
import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';

const DEFAULT_CURRENCY = 'EUR';

type LineItemNode = {
  id: string;
  name?: string | null;
  quantity?: number | null;
  discountPercent?: number | null;
  unitPrice?: Money | null;
  total?: Money | null;
  product?: { name?: string | null; price?: Money | null } | null;
};

type OpportunityQueryResult = {
  opportunity?: { lineItemsTotal?: Money | null } | null;
};

const MONEY_SELECTION = { amountMicros: true, currencyCode: true };

const LINE_ITEM_NODE = {
  id: true,
  name: true,
  quantity: true,
  discountPercent: true,
  unitPrice: MONEY_SELECTION,
  total: MONEY_SELECTION,
  product: { name: true, price: MONEY_SELECTION },
};

// Returns the total it leaves on the line item, so the caller can sum without
// reading every record a second time.
const syncLineItem = async (
  client: RecordClient,
  lineItem: LineItemNode,
): Promise<Money | null> => {
  const ownUnitPriceMicros = toMicros(lineItem.unitPrice);
  const unitPrice =
    ownUnitPriceMicros === null ? lineItem.product?.price : lineItem.unitPrice;
  const unitPriceMicros = toMicros(unitPrice);
  const currencyCode = unitPrice?.currencyCode || DEFAULT_CURRENCY;
  const data: Record<string, unknown> = {};

  if (ownUnitPriceMicros === null && unitPriceMicros !== null) {
    data.unitPrice = { amountMicros: unitPriceMicros, currencyCode };
  }

  if (!lineItem.name && lineItem.product?.name) {
    data.name = lineItem.product.name;
  }

  const total =
    unitPriceMicros === null
      ? null
      : {
          amountMicros: computeLineItemTotalMicros({
            quantity: lineItem.quantity ?? 1,
            unitPriceMicros,
            discountPercent: lineItem.discountPercent ?? 0,
          }),
          currencyCode,
        };

  if (total !== null && !isSameMoney(lineItem.total, total)) {
    data.total = total;
  }

  // Writing only real changes is what ends the update loop: this function
  // runs again on its own write and then finds nothing left to do.
  if (Object.keys(data).length > 0) {
    await client.mutation({
      updateLineItem: { __args: { id: lineItem.id, data }, id: true },
    });
  }

  return total;
};

// Amounts are not converted, so a sum over several currencies would be wrong.
// No sum is shown then, and the quote names the reason.
const sumTotals = (totals: Money[]): Money | null => {
  const currencyCodes = new Set(totals.map(({ currencyCode }) => currencyCode));

  if (currencyCodes.size > 1) {
    return null;
  }

  return {
    amountMicros: totals.reduce(
      (sum, total) => sum + (toMicros(total) ?? 0),
      0,
    ),
    currencyCode: totals[0]?.currencyCode ?? DEFAULT_CURRENCY,
  };
};

export const recomputeOpportunityLineItems = async (
  client: RecordClient,
  opportunityId: string,
): Promise<void> => {
  const { opportunity } = (await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      lineItemsTotal: MONEY_SELECTION,
    },
  })) as OpportunityQueryResult;

  if (!opportunity) {
    return;
  }

  const lineItems = await fetchAllPages<LineItemNode>(
    client,
    'lineItems',
    { opportunityId: { eq: opportunityId } },
    LINE_ITEM_NODE,
    { throwOnTruncate: true },
  );
  const totals: Money[] = [];

  for (const lineItem of lineItems) {
    const total = await syncLineItem(client, lineItem);

    if (total !== null) {
      totals.push(total);
    }
  }

  const lineItemsTotal = lineItems.length > 0 ? sumTotals(totals) : null;

  if (isSameMoney(opportunity.lineItemsTotal, lineItemsTotal)) {
    return;
  }

  await client.mutation({
    updateOpportunity: {
      __args: { id: opportunityId, data: { lineItemsTotal } },
      id: true,
    },
  });
};
