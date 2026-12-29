import { defineObject, FieldType } from 'twenty-sdk/define';

export const EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER =
  'aa32b46a-ff0e-4958-b42e-1a2db9f854c6';

export const EQUIPMENT_PRICE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'a8ce3a87-f94b-4ca1-aba1-52e7245da128';
export const EQUIPMENT_PRICE_SURCHARGE_FIELD_UNIVERSAL_IDENTIFIER =
  '560316b7-880a-4caa-9f93-f77308b177c0';
export const EQUIPMENT_PRICE_IS_INCLUDED_FIELD_UNIVERSAL_IDENTIFIER =
  '9fe13dcc-0ae3-4206-a37d-aa83feda91c4';
export const EQUIPMENT_PRICE_IS_AVAILABLE_FIELD_UNIVERSAL_IDENTIFIER =
  '44b51aae-55fa-4b13-9575-2357b6f31bbd';
export const EQUIPMENT_PRICE_CATEGORY_FIELD_UNIVERSAL_IDENTIFIER =
  'fbaf9a8a-4b3e-4048-8984-3785065ba878';
export const EQUIPMENT_PRICE_ALLOWED_WIDTHS_FIELD_UNIVERSAL_IDENTIFIER =
  'a7acfba6-8004-411d-a8f3-877a7846db93';
export const EQUIPMENT_PRICE_ALLOWED_FRAME_COLORS_FIELD_UNIVERSAL_IDENTIFIER =
  'd8f3e253-41e0-4ca6-8711-16b36f403d53';
export const EQUIPMENT_PRICE_ALLOWED_UPHOLSTERY_COLORS_FIELD_UNIVERSAL_IDENTIFIER =
  '9b92a1f3-888f-4774-ad76-bc481d0e44de';

export default defineObject({
  universalIdentifier: EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'equipmentPrice',
  namePlural: 'equipmentPrices',
  labelSingular: 'Equipment price',
  labelPlural: 'Equipment prices',
  description: 'What an option costs on one bed, and whether it fits that bed',
  icon: 'IconReceiptEuro',
  labelIdentifierFieldMetadataUniversalIdentifier:
    EQUIPMENT_PRICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: EQUIPMENT_PRICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'For example the bed and the option it prices',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: EQUIPMENT_PRICE_SURCHARGE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'surcharge',
      label: 'Surcharge',
      description:
        'Net price of the option for this bed, replaces the list price',
      icon: 'IconCurrencyEuro',
      isNullable: true,
    },
    {
      universalIdentifier:
        EQUIPMENT_PRICE_IS_INCLUDED_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isIncluded',
      label: 'Included',
      description: 'The bed already comes with this option at no extra cost',
      icon: 'IconGift',
      defaultValue: false,
    },
    {
      universalIdentifier:
        EQUIPMENT_PRICE_IS_AVAILABLE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isAvailable',
      label: 'Available',
      description: 'Whether the option fits this bed',
      icon: 'IconCheck',
      defaultValue: true,
    },
    {
      universalIdentifier: EQUIPMENT_PRICE_CATEGORY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'category',
      label: 'Category',
      description: 'Groups the options in the bed configurator',
      icon: 'IconTag',
      isNullable: true,
    },
    {
      universalIdentifier:
        EQUIPMENT_PRICE_ALLOWED_WIDTHS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'allowedWidths',
      label: 'Allowed widths',
      description:
        'Comma-separated, for example 65 cm, 80 cm. Empty means every width',
      icon: 'IconRuler',
      isNullable: true,
    },
    {
      universalIdentifier:
        EQUIPMENT_PRICE_ALLOWED_FRAME_COLORS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'allowedFrameColors',
      label: 'Allowed frame colors',
      description: 'Comma-separated. Empty means every color',
      icon: 'IconPalette',
      isNullable: true,
    },
    {
      universalIdentifier:
        EQUIPMENT_PRICE_ALLOWED_UPHOLSTERY_COLORS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'allowedUpholsteryColors',
      label: 'Allowed upholstery colors',
      description: 'Comma-separated. Empty means every color',
      icon: 'IconPalette',
      isNullable: true,
    },
  ],
});
