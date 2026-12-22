import { defineObject, FieldType } from 'twenty-sdk/define';

export const LINE_ITEM_UNIVERSAL_IDENTIFIER =
  '935d04a1-6719-42a1-b5bf-14aad10d5195';

export const LINE_ITEM_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '2b1a6956-e79f-498d-9634-225392fe7e6e';
export const LINE_ITEM_QUANTITY_FIELD_UNIVERSAL_IDENTIFIER =
  '746b5b21-7406-415b-b4f8-3ca96ac0a43e';
export const LINE_ITEM_UNIT_PRICE_FIELD_UNIVERSAL_IDENTIFIER =
  '2f1c19db-eb6a-44cf-963b-709a4658e95f';
export const LINE_ITEM_DISCOUNT_PERCENT_FIELD_UNIVERSAL_IDENTIFIER =
  '8462237d-29da-42b4-ba56-07c7a985e0ac';
export const LINE_ITEM_TOTAL_FIELD_UNIVERSAL_IDENTIFIER =
  'a3b69c18-a86f-497b-8f95-40bae88833ef';
export const LINE_ITEM_QUOTE_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  'c254e470-bd2d-4d28-9696-197ece00a8c9';

export default defineObject({
  universalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  nameSingular: 'lineItem',
  namePlural: 'lineItems',
  labelSingular: 'Line item',
  labelPlural: 'Line items',
  description: 'A product with quantity and price on an opportunity',
  icon: 'IconListDetails',
  labelIdentifierFieldMetadataUniversalIdentifier:
    LINE_ITEM_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: LINE_ITEM_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'Filled from the product name when left empty',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: LINE_ITEM_QUANTITY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'quantity',
      label: 'Quantity',
      icon: 'IconHash',
      defaultValue: 1,
    },
    {
      universalIdentifier: LINE_ITEM_UNIT_PRICE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'unitPrice',
      label: 'Unit price',
      description: 'Filled from the product list price when left empty',
      icon: 'IconCurrencyEuro',
      isNullable: true,
    },
    {
      universalIdentifier:
        LINE_ITEM_DISCOUNT_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'discountPercent',
      label: 'Discount (%)',
      icon: 'IconDiscount',
      isNullable: true,
    },
    {
      universalIdentifier: LINE_ITEM_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'total',
      label: 'Total',
      description: 'Quantity times unit price minus discount, set automatically',
      icon: 'IconSum',
      isNullable: true,
    },
    {
      universalIdentifier: LINE_ITEM_QUOTE_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'quoteText',
      label: 'Quote text',
      description:
        'Printed on quotes instead of the quote text of the product',
      icon: 'IconFileText',
      isNullable: true,
    },
  ],
});
