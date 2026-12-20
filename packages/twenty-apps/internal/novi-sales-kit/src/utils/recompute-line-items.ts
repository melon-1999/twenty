import { computeLineItemTotalMicros } from './compute-line-item-total-micros';
import { type Money, toMicros } from './money';
import { type RecordClient } from './record-client';

const MAX_LINE_ITEMS_PER_OPPORTUNITY = 200;

type LineItemNode = {
  id: string;
  name?: string | null;
  quantity?: number | null;
  discountPercent?: number | null;
  unitPrice?: Money | null;
  total?: Money | null;
  product?: { name?: string | null; price?: Money | null } | null;
};

type LineItemsQueryResult = {
  lineItems?: { edges?: { node: LineItemNode }[] } | null;
  opportunity?: { lineItemsTotal?: Money | null } | null;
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
  const data: Record<string, unknown> = {};

  if (ownUnitPriceMicros === null && unitPriceMicros !== null) {
    data.unitPrice = {
      amountMicros: unitPriceMicros,
      currencyCode: unitPrice?.currencyCode,
    };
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
          currencyCode: unitPrice?.currencyCode,
        };

  if (
    total !== null &&
    (toMicros(lineItem.total) !== total.amountMicros ||
      lineItem.total?.currencyCode !== total.currencyCode)
  ) {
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

export const recomputeOpportunityLineItems = async (
  client: RecordClient,
  opportunityId: string,
): Promise<void> => {
  const result = (await client.query({
    lineItems: {
      __args: {
        filter: { opportunityId: { eq: opportunityId } },
        first: MAX_LINE_ITEMS_PER_OPPORTUNITY,
      },
      edges: {
        node: {
          id: true,
          name: true,
          quantity: true,
          discountPercent: true,
          unitPrice: { amountMicros: true, currencyCode: true },
          total: { amountMicros: true, currencyCode: true },
          product: {
            name: true,
            price: { amountMicros: true, currencyCode: true },
          },
        },
      },
    },
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      lineItemsTotal: { amountMicros: true, currencyCode: true },
    },
  })) as LineItemsQueryResult;
  const edges = result.lineItems?.edges ?? [];

  if (!result.opportunity) {
    return;
  }

  let sumMicros = 0;
  let currencyCode: string | null | undefined;

  for (const edge of edges) {
    const total = await syncLineItem(client, edge.node);

    if (total !== null) {
      sumMicros += Number(total.amountMicros);
      currencyCode ??= total.currencyCode;
    }
  }

  const nextMicros = edges.length > 0 ? sumMicros : null;

  if (toMicros(result.opportunity.lineItemsTotal) === nextMicros) {
    return;
  }

  await client.mutation({
    updateOpportunity: {
      __args: {
        id: opportunityId,
        data: {
          lineItemsTotal:
            nextMicros === null
              ? null
              : { amountMicros: nextMicros, currencyCode: currencyCode ?? 'EUR' },
        },
      },
      id: true,
    },
  });
};
