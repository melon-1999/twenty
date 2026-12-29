import { computeLineItemTotalMicros } from './compute-line-item-total-micros';
import { computeQuoteTotals, type QuoteTotals } from './compute-quote-totals';
import { type Money, toMicros } from './money';
import { splitRequirementList } from './stage-requirements';

const DEFAULT_CURRENCY = 'EUR';
const DEFAULT_TAX_PERCENT = 19;
const MICROS_PER_CENT = 10_000;
const WIDTH_OPTION_NAME = /^(?:Liegen)?breite\s+(\d+(?:[.,]\d+)?)\s*cm\b/i;

export type BedProduct = {
  id: string;
  name?: string | null;
  code?: string | null;
  description?: string | null;
  quoteText?: string | null;
  price?: Money | null;
  taxPercent?: number | null;
  isActive?: boolean | null;
};

export type EquipmentPrice = {
  id: string;
  baseProductId?: string | null;
  optionProductId?: string | null;
  optionProduct?: BedProduct | null;
  surcharge?: Money | null;
  isIncluded?: boolean | null;
  isAvailable?: boolean | null;
  category?: string | null;
  allowedWidths?: string | null;
  allowedFrameColors?: string | null;
  allowedUpholsteryColors?: string | null;
};

export type BedDelivery =
  | { type: 'standard'; product: BedProduct | undefined }
  | { type: 'custom'; amountMicros: number | null }
  | { type: 'pickup' };

export type BedOption = {
  id: string;
  product: BedProduct;
  category: string;
  isIncluded: boolean;
  isListPrice: boolean;
  isSetByWidth: boolean;
  isSelected: boolean;
  unitPriceMicros: number | null;
  currencyCode: string;
  missingFields: AllowedField[];
};

export type BedLineItem = {
  opportunityId: string;
  productId?: string;
  name: string;
  quantity: number;
  unitPrice: { amountMicros: number; currencyCode: string };
  quoteText?: string;
  groupLabel: string;
  sortOrder: number;
};

export type BedIssue =
  | 'INVALID_QUANTITY'
  | 'MISSING_BASE_PRICE'
  | 'MISSING_OPTION_PRICE'
  | 'MISSING_DELIVERY_PRICE'
  | 'MISSING_SELECTION'
  | 'MIXED_CURRENCIES'
  | 'UNAVAILABLE_WIDTH';

export type ExistingLineItem = {
  groupLabel?: string | null;
  sortOrder?: number | null;
};

type BedSelection = {
  width: string;
  frameColor: string;
  upholsteryColor: string;
};

export type ConfigureBedArgs = BedSelection & {
  opportunityId: string;
  baseProduct: BedProduct;
  equipmentPrices: EquipmentPrice[];
  // Only used for options without any equipment price on this bed.
  listPriceOptions?: BedProduct[];
  selectedOptionIds: string[];
  quantity: number;
  delivery: BedDelivery;
  taxPercent?: number;
  existingLineItems?: ExistingLineItem[];
};

export type BedConfiguration = {
  options: BedOption[];
  lineItems: BedLineItem[];
  totals: QuoteTotals;
  currencyCode: string;
  issues: BedIssue[];
};

export type AllowedField =
  | 'allowedWidths'
  | 'allowedFrameColors'
  | 'allowedUpholsteryColors';

const getWidthNumber = (value: string): number | null => {
  const match = /\d+(?:[.,]\d+)?/.exec(value);

  return match ? Number(match[0].replace(',', '.')) : null;
};

// Widths with a surcharge are products of their own, named after the width.
const getOptionWidth = (
  product: BedProduct | null | undefined,
): number | null => {
  const match = WIDTH_OPTION_NAME.exec(product?.name?.trim() ?? '');

  return match ? getWidthNumber(match[1]) : null;
};

const normalizeValue = (field: AllowedField, value: string): string => {
  const width = field === 'allowedWidths' ? getWidthNumber(value) : null;

  return width === null ? value.trim().toLowerCase() : String(width);
};

const isSellable = (entry: EquipmentPrice): boolean =>
  entry.isAvailable !== false && entry.optionProduct?.isActive !== false;

const uniqueValues = (field: AllowedField, values: string[]): string[] => [
  ...new Map(
    values.map((value) => [normalizeValue(field, value), value]),
  ).values(),
];

const formatWidth = (width: string): string => {
  const trimmed = width.trim();

  return /^\d+(?:[.,]\d+)?$/.test(trimmed) ? `${trimmed} cm` : trimmed;
};

// An entry without an option describes the bed itself, so its values win over
// those collected from the options. An empty result means free text.
export const getAllowedValues = (
  equipmentPrices: EquipmentPrice[],
  field: AllowedField,
): string[] => {
  const entries = equipmentPrices.filter(isSellable);
  const collect = (candidates: EquipmentPrice[]): string[] =>
    candidates.flatMap((entry) => splitRequirementList(entry[field] ?? ''));
  const bedValues = collect(entries.filter((entry) => !entry.optionProductId));

  if (bedValues.length > 0) {
    return uniqueValues(field, bedValues);
  }

  const optionValues = collect(
    entries.filter((entry) => getOptionWidth(entry.optionProduct) === null),
  );

  if (optionValues.length === 0) {
    return [];
  }

  const surchargeWidths =
    field === 'allowedWidths'
      ? entries.flatMap((entry) => {
          const width = getOptionWidth(entry.optionProduct);

          return width === null
            ? []
            : [`${String(width).replace('.', ',')} cm`];
        })
      : [];

  return uniqueValues(field, [...optionValues, ...surchargeWidths]);
};

export const getIncludedOptionIds = (
  equipmentPrices: EquipmentPrice[],
): string[] => [
  ...new Set(
    equipmentPrices.flatMap((entry) =>
      isSellable(entry) && entry.isIncluded === true && entry.optionProductId
        ? [entry.optionProductId]
        : [],
    ),
  ),
];

const getSelectedValues = (
  selection: BedSelection,
): [AllowedField, string][] => [
  ['allowedWidths', selection.width],
  ['allowedFrameColors', selection.frameColor],
  ['allowedUpholsteryColors', selection.upholsteryColor],
];

const getMissingFields = (
  entry: EquipmentPrice,
  selection: BedSelection,
): AllowedField[] =>
  getSelectedValues(selection).flatMap(([field, selected]) =>
    selected.trim() === '' &&
    splitRequirementList(entry[field] ?? '').length > 0
      ? [field]
      : [],
  );

// null means the entry does not fit. Higher numbers fit the chosen width and
// colors more closely, so a price for one width beats the general price.
const scoreEntry = (
  entry: EquipmentPrice,
  selection: BedSelection,
): number | null => {
  let score = 0;

  for (const [field, selected] of getSelectedValues(selection)) {
    const allowed = splitRequirementList(entry[field] ?? '');

    if (allowed.length === 0) {
      continue;
    }

    if (selected.trim() === '') {
      score -= 1;
      continue;
    }

    const selectedValue = normalizeValue(field, selected);

    if (
      !allowed.some((value) => normalizeValue(field, value) === selectedValue)
    ) {
      return null;
    }

    score += 1;
  }

  return score;
};

// The closest entry decides, so one that rules an option out for a width beats
// the general price. It has no say while that width is not chosen yet.
const pickEntries = (
  equipmentPrices: EquipmentPrice[],
  selection: BedSelection,
): Map<string, EquipmentPrice> => {
  const picked = new Map<string, { entry: EquipmentPrice; score: number }>();

  for (const entry of equipmentPrices) {
    const score = scoreEntry(entry, selection);

    if (
      !entry.optionProductId ||
      !entry.optionProduct ||
      score === null ||
      (entry.isAvailable === false &&
        getMissingFields(entry, selection).length > 0)
    ) {
      continue;
    }

    const current = picked.get(entry.optionProductId);

    if (
      !current ||
      score > current.score ||
      (score === current.score &&
        current.entry.isAvailable === false &&
        entry.isAvailable !== false)
    ) {
      picked.set(entry.optionProductId, { entry, score });
    }
  }

  return new Map(
    [...picked].flatMap(([id, { entry }]) =>
      isSellable(entry) ? [[id, entry]] : [],
    ),
  );
};

const buildOptions = ({
  equipmentPrices,
  listPriceOptions = [],
  selectedOptionIds,
  baseCurrencyCode,
  ...selection
}: BedSelection &
  Pick<
    ConfigureBedArgs,
    'equipmentPrices' | 'listPriceOptions' | 'selectedOptionIds'
  > & { baseCurrencyCode: string }): BedOption[] => {
  const selectedWidth = getWidthNumber(selection.width);
  const pricedOptionIds = new Set(
    equipmentPrices.map((entry) => entry.optionProductId),
  );
  const candidates = [
    ...[...pickEntries(equipmentPrices, selection).values()].flatMap((entry) =>
      entry.optionProduct
        ? [
            {
              product: entry.optionProduct,
              category: entry.category?.trim() ?? '',
              isIncluded: entry.isIncluded === true,
              isListPrice: false,
              price: entry.surcharge,
              missingFields: getMissingFields(entry, selection),
            },
          ]
        : [],
    ),
    ...listPriceOptions
      .filter(
        (product) =>
          product.isActive !== false && !pricedOptionIds.has(product.id),
      )
      .map((product) => ({
        product,
        category: '',
        isIncluded: false,
        isListPrice: true,
        price: product.price,
        missingFields: [],
      })),
  ];

  return candidates.flatMap(({ price, ...candidate }) => {
    const optionWidth = getOptionWidth(candidate.product);

    if (optionWidth !== null && optionWidth !== selectedWidth) {
      return [];
    }

    return [
      {
        ...candidate,
        id: candidate.product.id,
        isSetByWidth: optionWidth !== null,
        isSelected:
          optionWidth !== null ||
          selectedOptionIds.includes(candidate.product.id),
        unitPriceMicros: candidate.isIncluded ? 0 : toMicros(price),
        currencyCode: candidate.isIncluded
          ? baseCurrencyCode
          : price?.currencyCode || DEFAULT_CURRENCY,
      },
    ];
  });
};

const isWidthUnavailable = (
  equipmentPrices: EquipmentPrice[],
  options: BedOption[],
  width: string,
): boolean => {
  const selectedWidth = getWidthNumber(width);

  return (
    selectedWidth !== null &&
    !options.some((option) => option.isSetByWidth) &&
    equipmentPrices.some(
      (entry) => getOptionWidth(entry.optionProduct) === selectedWidth,
    )
  );
};

// The text on a line item replaces the one of the product on the quote, so the
// text of the product has to be repeated here.
const buildQuoteText = (
  baseProduct: BedProduct,
  selection: BedSelection,
  options: BedOption[],
  delivery: BedDelivery,
): string => {
  const freeOptionNames = options
    .filter((option) => option.unitPriceMicros === 0 && !option.isSetByWidth)
    .map((option) => option.product.name ?? '');
  const details = [
    ['Liegenbreite', formatWidth(selection.width)],
    ['Rahmenfarbe', selection.frameColor.trim()],
    ['Polsterfarbe', selection.upholsteryColor.trim()],
    ['Inklusive', freeOptionNames.filter(Boolean).join(', ')],
    ['Lieferung', delivery.type === 'pickup' ? 'Selbstabholung' : ''],
  ];

  return [
    baseProduct.quoteText?.trim() ?? '',
    ...details.map(([label, value]) => (value ? `${label}: ${value}` : '')),
  ]
    .filter(Boolean)
    .join('\n');
};

const buildGroupLabel = (
  name: string,
  existingLineItems: ExistingLineItem[],
): string => {
  const takenLabels = new Set(
    existingLineItems.map((lineItem) => lineItem.groupLabel),
  );
  let label = name;

  for (let number = 2; takenLabels.has(label); number++) {
    label = `${name} (${number})`;
  }

  return label;
};

const getLastSortOrder = (existingLineItems: ExistingLineItem[]): number =>
  existingLineItems.reduce(
    (highest, { sortOrder }) => Math.max(highest, sortOrder ?? 0),
    existingLineItems.length,
  );

type LineDraft = {
  product?: BedProduct;
  name: string;
  quantity: number;
  unitPriceMicros: number;
  currencyCode: string;
  quoteText?: string;
};

const buildDeliveryDraft = (
  delivery: BedDelivery,
  baseCurrencyCode: string,
): LineDraft | null => {
  if (delivery.type === 'pickup') {
    return null;
  }

  const product = delivery.type === 'standard' ? delivery.product : undefined;
  const unitPriceMicros =
    delivery.type === 'standard'
      ? toMicros(product?.price)
      : delivery.amountMicros;

  if (unitPriceMicros === null) {
    return null;
  }

  return {
    product,
    name: product?.name || 'Lieferung',
    quantity: 1,
    unitPriceMicros,
    currencyCode: product
      ? product.price?.currencyCode || DEFAULT_CURRENCY
      : baseCurrencyCode,
  };
};

export const configureBed = ({
  opportunityId,
  baseProduct,
  equipmentPrices,
  listPriceOptions,
  selectedOptionIds,
  width,
  frameColor,
  upholsteryColor,
  quantity,
  delivery,
  taxPercent = DEFAULT_TAX_PERCENT,
  existingLineItems = [],
}: ConfigureBedArgs): BedConfiguration => {
  const selection = { width, frameColor, upholsteryColor };
  const currencyCode = baseProduct.price?.currencyCode || DEFAULT_CURRENCY;
  const isQuantityValid = Number.isInteger(quantity) && quantity > 0;
  const bedCount = isQuantityValid ? quantity : 1;
  const basePriceMicros = toMicros(baseProduct.price);
  const options = buildOptions({
    ...selection,
    equipmentPrices,
    listPriceOptions,
    selectedOptionIds,
    baseCurrencyCode: currencyCode,
  });
  const selectedOptions = options.filter((option) => option.isSelected);
  const deliveryDraft = buildDeliveryDraft(delivery, currencyCode);
  const drafts: LineDraft[] = [
    {
      product: baseProduct,
      name: baseProduct.name || 'Liege',
      quantity: bedCount,
      unitPriceMicros: basePriceMicros ?? 0,
      currencyCode,
      quoteText: buildQuoteText(
        baseProduct,
        selection,
        selectedOptions,
        delivery,
      ),
    },
    ...selectedOptions.flatMap((option) =>
      option.unitPriceMicros === null || option.unitPriceMicros === 0
        ? []
        : [
            {
              product: option.product,
              name: option.product.name || 'Ausstattung',
              quantity: bedCount,
              unitPriceMicros: option.unitPriceMicros,
              currencyCode: option.currencyCode,
            },
          ],
    ),
    ...(deliveryDraft ? [deliveryDraft] : []),
  ];
  const checks: [BedIssue, boolean][] = [
    ['INVALID_QUANTITY', !isQuantityValid],
    ['MISSING_BASE_PRICE', basePriceMicros === null],
    [
      'MISSING_OPTION_PRICE',
      selectedOptions.some((option) => option.unitPriceMicros === null),
    ],
    [
      'MISSING_SELECTION',
      selectedOptions.some((option) => option.missingFields.length > 0),
    ],
    [
      'MISSING_DELIVERY_PRICE',
      delivery.type !== 'pickup' && deliveryDraft === null,
    ],
    [
      'MIXED_CURRENCIES',
      drafts.some((draft) => draft.currencyCode !== currencyCode),
    ],
    ['UNAVAILABLE_WIDTH', isWidthUnavailable(equipmentPrices, options, width)],
  ];
  const issues = checks.flatMap(([issue, isFound]) => (isFound ? [issue] : []));
  const groupLabel = buildGroupLabel(drafts[0].name, existingLineItems);
  const lastSortOrder = getLastSortOrder(existingLineItems);

  return {
    options,
    currencyCode,
    issues,
    totals: computeQuoteTotals(
      drafts.map((draft) => ({
        netMicros: computeLineItemTotalMicros({
          quantity: draft.quantity,
          unitPriceMicros: draft.unitPriceMicros,
          discountPercent: 0,
        }),
        taxPercent: draft.product?.taxPercent ?? taxPercent,
      })),
    ),
    lineItems:
      issues.length > 0
        ? []
        : drafts.map((draft, index) => ({
            opportunityId,
            ...(draft.product ? { productId: draft.product.id } : {}),
            name: draft.name,
            quantity: draft.quantity,
            unitPrice: {
              amountMicros: draft.unitPriceMicros,
              currencyCode: draft.currencyCode,
            },
            ...(draft.quoteText ? { quoteText: draft.quoteText } : {}),
            groupLabel,
            sortOrder: lastSortOrder + index + 1,
          })),
  };
};

export const parseAmountToMicros = (value: string): number | null => {
  const compact = value.replace(/[\s€]/g, '');
  const match =
    /^(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/.exec(compact) ??
    /^(\d+)(?:[.,](\d{1,2}))?$/.exec(compact);

  if (!match) {
    return null;
  }

  const cents =
    Number(match[1].replace(/\./g, '')) * 100 +
    Number((match[2] ?? '').padEnd(2, '0'));

  return cents * MICROS_PER_CENT;
};
