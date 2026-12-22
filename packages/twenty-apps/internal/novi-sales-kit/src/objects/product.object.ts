import { defineObject, FieldType } from 'twenty-sdk/define';

export const PRODUCT_UNIVERSAL_IDENTIFIER =
  '63a2138e-bf2b-422b-8508-0fc65fe17732';

export const PRODUCT_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'fc65eb52-c15b-4ba3-881c-79e6bde6464b';
export const PRODUCT_CODE_FIELD_UNIVERSAL_IDENTIFIER =
  'af52d9a8-8872-447d-8330-40d4c6040614';
export const PRODUCT_PRICE_FIELD_UNIVERSAL_IDENTIFIER =
  '84377821-c444-4f1f-80ce-a180318083fd';
export const PRODUCT_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER =
  '5aab8691-6246-42a4-8a50-a1bbff2b082e';
export const PRODUCT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER =
  'faed62f4-b69a-4e3c-a9c1-e170ab44179b';
export const PRODUCT_QUOTE_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  'fec1faa3-dbca-4e44-818b-ebb2f03273d6';
export const PRODUCT_TAX_PERCENT_FIELD_UNIVERSAL_IDENTIFIER =
  'd931a75b-8266-41dc-9f32-d473e371f4f2';

export default defineObject({
  universalIdentifier: PRODUCT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'product',
  namePlural: 'products',
  labelSingular: 'Product',
  labelPlural: 'Products',
  description: 'Something the company sells, with its list price',
  icon: 'IconBox',
  labelIdentifierFieldMetadataUniversalIdentifier:
    PRODUCT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: PRODUCT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: PRODUCT_CODE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'code',
      label: 'Product code',
      icon: 'IconBarcode',
      isNullable: true,
    },
    {
      universalIdentifier: PRODUCT_PRICE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'price',
      label: 'List price',
      description: 'Copied to a line item when it has no unit price',
      icon: 'IconCurrencyEuro',
      isNullable: true,
    },
    {
      universalIdentifier: PRODUCT_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'description',
      label: 'Description',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier: PRODUCT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      description: 'Inactive products stay on old deals but are not sold anymore',
      icon: 'IconCheck',
      defaultValue: true,
    },
    {
      universalIdentifier: PRODUCT_QUOTE_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'quoteText',
      label: 'Quote text',
      description:
        'Printed below the name on quotes',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier: PRODUCT_TAX_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'taxPercent',
      label: 'Tax (%)',
      description:
        'Leave empty for the tax rate of the quote template',
      icon: 'IconReceiptTax',
      isNullable: true,
    },
  ],
});
