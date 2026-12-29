import { computeLineItemTotalMicros } from './compute-line-item-total-micros';
import { roundToCentMicros } from './compute-quote-totals';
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
  isOptional?: boolean | null;
  unitPrice?: Money | null;
  total?: Money | null;
  product?: { name?: string | null; price?: Money | null } | null;
};

type OpportunityQueryResult = {
  opportunity?: {
    amount?: Money | null;
    isAmountManual?: boolean | null;
    lineItemsTotal?: Money | null;
  } | null;
};

const MONEY_SELECTION = { amountMicros: true, currencyCode: true };

const LINE_ITEM_NODE = {
  id: true,
  name: true,
  quantity: true,
  discountPercent: true,
  isOptional: true,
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
          amountMicros: roundToCentMicros(
            computeLineItemTotalMicros({
              quantity: lineItem.quantity ?? 1,
              unitPriceMicros,
              discountPercent: lineItem.discountPercent ?? 0,
            }),
          ),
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

// The flag may be set while the line items are being synced, so the write
// checks it again.
const updateAmountUnlessManual = (
  client: RecordClient,
  opportunityId: string,
  amount: Money | null,
) =>
  client.mutation({
    updateOpportunities: {
      __args: {
        filter: {
          and: [
            { id: { eq: opportunityId } },
            {
              or: [
                { isAmountManual: { eq: false } },
                { isAmountManual: { is: 'NULL' } },
              ],
            },
          ],
        },
        data: { amount },
      },
      id: true,
    },
  });

export const recomputeOpportunityLineItems = async (
  client: RecordClient,
  opportunityId: string,
): Promise<void> => {
  const { opportunity } = (await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      amount: MONEY_SELECTION,
      isAmountManual: true,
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
  let nonOptionalCount = 0;

  for (const lineItem of lineItems) {
    const total = await syncLineItem(client, lineItem);

    if (lineItem.isOptional === true) {
      continue;
    }

    nonOptionalCount += 1;

    if (total !== null) {
      totals.push(total);
    }
  }

  const lineItemsTotal = nonOptionalCount > 0 ? sumTotals(totals) : null;
  // Line items without any price sum up to 0, which must not replace an
  // estimate. An amount that never came from the line items is one as well.
  const isAmountDerived =
    lineItemsTotal === null
      ? isSameMoney(opportunity.amount, opportunity.lineItemsTotal)
      : totals.length > 0;

  // Written before the total: a retry after a failure still needs the old total
  // to tell a derived amount from an estimate.
  if (
    isAmountDerived &&
    opportunity.isAmountManual !== true &&
    !isSameMoney(opportunity.amount, lineItemsTotal)
  ) {
    await updateAmountUnlessManual(client, opportunityId, lineItemsTotal);
  }

  if (!isSameMoney(opportunity.lineItemsTotal, lineItemsTotal)) {
    await client.mutation({
      updateOpportunity: {
        __args: { id: opportunityId, data: { lineItemsTotal } },
        id: true,
      },
    });
  }
};
