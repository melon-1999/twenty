import { defineObject, FieldType } from 'twenty-sdk/define';

export const QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER =
  'd7008e34-fbc6-4a06-a794-3cb1e6aed2bc';

export const QUOTE_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '1f28ada2-183e-4033-a1da-552f7854f170';
export const QUOTE_TEMPLATE_LOGO_FIELD_UNIVERSAL_IDENTIFIER =
  '1450d2fc-9a93-4eb9-9e8e-385cd549059f';
export const QUOTE_TEMPLATE_TAGLINE_FIELD_UNIVERSAL_IDENTIFIER =
  '874989a8-3587-43d5-a431-0588bf51582d';
export const QUOTE_TEMPLATE_COLOR_FIELD_UNIVERSAL_IDENTIFIER =
  'dacff88a-73a2-465c-bbc4-99b79f3c8c50';
export const QUOTE_TEMPLATE_SENDER_LINE_FIELD_UNIVERSAL_IDENTIFIER =
  'f02316ab-599c-4fa7-aeef-17ac95373a19';
export const QUOTE_TEMPLATE_FOOTER_LEFT_FIELD_UNIVERSAL_IDENTIFIER =
  '431f9e93-42a5-451b-b4e5-1e06dd50ac34';
export const QUOTE_TEMPLATE_FOOTER_CENTER_FIELD_UNIVERSAL_IDENTIFIER =
  'd9536d0d-c180-4a15-b42b-d062af8a9744';
export const QUOTE_TEMPLATE_FOOTER_RIGHT_FIELD_UNIVERSAL_IDENTIFIER =
  '436c2986-78a4-46cd-b349-b4f8b230f446';
export const QUOTE_TEMPLATE_INTRO_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  'ae754aa8-b3dd-4397-9a03-a163e2d6ae28';
export const QUOTE_TEMPLATE_DELIVERY_TIME_FIELD_UNIVERSAL_IDENTIFIER =
  '4cc0809c-17d9-4835-a0d2-f7bbfb9782ae';
export const QUOTE_TEMPLATE_CLOSING_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  '5d96c4a8-e94f-41f0-9298-f25732354341';
export const QUOTE_TEMPLATE_TAX_PERCENT_FIELD_UNIVERSAL_IDENTIFIER =
  '5a04cf2d-8303-4335-9eb6-827bf31500d9';
export const QUOTE_TEMPLATE_VALIDITY_DAYS_FIELD_UNIVERSAL_IDENTIFIER =
  'a20d766f-06b6-496d-8bf4-720459db5181';
export const QUOTE_TEMPLATE_NUMBER_PREFIX_FIELD_UNIVERSAL_IDENTIFIER =
  '25e3aca3-1f69-4e23-991c-b67d74719f72';
export const QUOTE_TEMPLATE_NEXT_NUMBER_FIELD_UNIVERSAL_IDENTIFIER =
  '0ac30d63-9ad2-4526-97cd-6ceccdb0778b';
export const QUOTE_TEMPLATE_LINE_ITEM_FIELDS_FIELD_UNIVERSAL_IDENTIFIER =
  'c2040d10-34b3-4096-b1ff-04ed0257b724';

export default defineObject({
  universalIdentifier: QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'quoteTemplate',
  namePlural: 'quoteTemplates',
  labelSingular: 'Quote template',
  labelPlural: 'Quote templates',
  description: 'Letterhead, texts and numbering for quotes. The oldest entry is used.',
  icon: 'IconTemplate',
  labelIdentifierFieldMetadataUniversalIdentifier:
    QUOTE_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier:
        QUOTE_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_LOGO_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.FILES,
      name: 'logo',
      label: 'Logo',
      description:
        'PNG or JPG for the letterhead',
      icon: 'IconPhoto',
      universalSettings: { maxNumberOfValues: 1 },
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_TAGLINE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'tagline',
      label: 'Tagline',
      description:
        'Short line at the top right of the letterhead',
      icon: 'IconQuote',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_COLOR_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'color',
      label: 'Color',
      description:
        'Hex value for bars and headings, for example #336799',
      icon: 'IconPalette',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_SENDER_LINE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'senderLine',
      label: 'Sender line',
      description:
        'Small line above the recipient, for example company, street and city',
      icon: 'IconMapPin',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_FOOTER_LEFT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'footerLeft',
      label: 'Footer left',
      description:
        'First line is printed in bold',
      icon: 'IconLayoutBottombar',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_FOOTER_CENTER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'footerCenter',
      label: 'Footer center',
      description:
        'First line is printed in bold',
      icon: 'IconLayoutBottombar',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_FOOTER_RIGHT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'footerRight',
      label: 'Footer right',
      description:
        'First line is printed in bold',
      icon: 'IconLayoutBottombar',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_INTRO_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'introText',
      label: 'Intro text',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_DELIVERY_TIME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'deliveryTime',
      label: 'Delivery time',
      icon: 'IconTruckDelivery',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_CLOSING_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'closingText',
      label: 'Closing text',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_TAX_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'taxPercent',
      label: 'Tax (%)',
      description:
        'For products without a tax rate of their own',
      icon: 'IconReceiptTax',
      defaultValue: 19,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_VALIDITY_DAYS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'validityDays',
      label: 'Valid for (days)',
      icon: 'IconCalendarTime',
      defaultValue: 30,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_NUMBER_PREFIX_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'numberPrefix',
      label: 'Number prefix',
      description:
        '{YY} stands for the two-digit year, for example A{YY}-',
      icon: 'IconHash',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_NEXT_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'nextNumber',
      label: 'Next number',
      description:
        'Counts up with every quote',
      icon: 'IconHash',
      defaultValue: 1,
    },
    {
      universalIdentifier:
        QUOTE_TEMPLATE_LINE_ITEM_FIELDS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'lineItemFields',
      label: 'Line item fields',
      description:
        'Fields of the line item to print below its name, separated by commas',
      icon: 'IconListDetails',
      isNullable: true,
    },
  ],
});
