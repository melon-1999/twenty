import {
  type BedLineItem,
  type BedProduct,
  configureBed,
  type ConfigureBedArgs,
  type EquipmentPrice,
  type ExistingLineItem,
} from '../utils/configure-bed';
import { createRecordClient } from '../utils/record-client';
import { fetchRecordsWithTruncation } from './use-records';

const MAX_PAGES = 25;
const STANDARD_DELIVERY_NAME = 'lieferung pauschal';
const MONEY_NODE = { amountMicros: true, currencyCode: true };
const PRODUCT_NODE = {
  id: true,
  name: true,
  code: true,
  description: true,
  quoteText: true,
  price: MONEY_NODE,
  taxPercent: true,
  isActive: true,
};
const EQUIPMENT_PRICE_NODE = {
  id: true,
  baseProductId: true,
  optionProductId: true,
  optionProduct: PRODUCT_NODE,
  surcharge: MONEY_NODE,
  isIncluded: true,
  isAvailable: true,
  category: true,
  allowedWidths: true,
  allowedFrameColors: true,
  allowedUpholsteryColors: true,
};

export type BedCatalog = {
  bedsWithEquipment: BedProduct[];
  otherProducts: BedProduct[];
  optionProducts: BedProduct[];
  equipmentPrices: EquipmentPrice[];
  standardDelivery: BedProduct | undefined;
  taxPercent: number | undefined;
};

// A partial price list would offer wrong prices without anyone noticing.
const fetchAll = async <TNode>(
  objectNamePlural: string,
  args: Record<string, unknown>,
  node: Record<string, unknown>,
): Promise<TNode[]> => {
  const { records, isTruncated } = await fetchRecordsWithTruncation<TNode>(
    objectNamePlural,
    args,
    node,
    MAX_PAGES,
  );

  if (isTruncated) {
    throw new Error(`Too many records in ${objectNamePlural}`);
  }

  return records;
};

export const fetchBedCatalog = async (): Promise<BedCatalog> => {
  const [allProducts, equipmentPrices, templates] = await Promise.all([
    fetchAll<BedProduct>(
      'products',
      { orderBy: [{ name: 'AscNullsLast' }] },
      PRODUCT_NODE,
    ),
    fetchAll<EquipmentPrice>(
      'equipmentPrices',
      { orderBy: [{ category: 'AscNullsLast' }, { name: 'AscNullsLast' }] },
      EQUIPMENT_PRICE_NODE,
    ),
    fetchAll<{ taxPercent?: number | null }>(
      'quoteTemplates',
      { orderBy: [{ createdAt: 'AscNullsLast' }] },
      { taxPercent: true },
    ),
  ]);
  const products = allProducts.filter((product) => product.isActive !== false);
  const bedIds = new Set(equipmentPrices.map((entry) => entry.baseProductId));
  const optionIds = new Set(
    equipmentPrices.map((entry) => entry.optionProductId),
  );
  const standardDelivery = products.find(
    (product) => product.name?.trim().toLowerCase() === STANDARD_DELIVERY_NAME,
  );

  return {
    bedsWithEquipment: products.filter((product) => bedIds.has(product.id)),
    otherProducts: products.filter(
      (product) =>
        !bedIds.has(product.id) &&
        !optionIds.has(product.id) &&
        product.id !== standardDelivery?.id,
    ),
    optionProducts: products.filter((product) => optionIds.has(product.id)),
    equipmentPrices,
    standardDelivery,
    taxPercent: templates[0]?.taxPercent ?? undefined,
  };
};

export const addBedToOpportunity = async (
  args: Omit<ConfigureBedArgs, 'existingLineItems'>,
): Promise<BedLineItem[]> => {
  const existingLineItems = await fetchAll<ExistingLineItem>(
    'lineItems',
    { filter: { opportunityId: { eq: args.opportunityId } } },
    { id: true, groupLabel: true, sortOrder: true },
  );
  const { lineItems } = configureBed({ ...args, existingLineItems });

  if (lineItems.length === 0) {
    throw new Error('The configuration is not complete');
  }

  await createRecordClient().mutation({
    createLineItems: { __args: { data: lineItems }, id: true },
  });

  return lineItems;
};
