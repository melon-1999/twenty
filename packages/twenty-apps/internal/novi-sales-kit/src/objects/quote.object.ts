import { defineObject, FieldType } from 'twenty-sdk/define';

export const QUOTE_UNIVERSAL_IDENTIFIER =
  '1b411052-1277-4952-8a08-398166da9853';

export const QUOTE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '8f5f88fb-66a3-4201-a047-c9529e548ba0';
export const QUOTE_STATUS_FIELD_UNIVERSAL_IDENTIFIER =
  'ca8ec0d7-b6a3-4dde-827a-e6c609da0b2d';
export const QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER =
  '1367ed6a-c4b1-4aa7-ad79-3f1df58520f2';
export const QUOTE_QUOTE_DATE_FIELD_UNIVERSAL_IDENTIFIER =
  '78b262bf-d6b4-4b64-9dea-be3a15dd56b1';
export const QUOTE_VALID_UNTIL_FIELD_UNIVERSAL_IDENTIFIER =
  '2fd149af-6b9f-44e0-9d17-c79d9a5d6b2b';
export const QUOTE_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER =
  'c27601a1-0a9a-4db8-bf4b-41d141a35c38';
export const QUOTE_SALUTATION_FIELD_UNIVERSAL_IDENTIFIER =
  'b3a38c44-a8e9-478c-9aa0-48956cf2e3fb';
export const QUOTE_INTRO_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  '29ffef88-fb17-400c-9329-e3d09938fc39';
export const QUOTE_DELIVERY_TIME_FIELD_UNIVERSAL_IDENTIFIER =
  '23e1d75a-527d-47df-98e8-e305e1b0cb49';
export const QUOTE_CLOSING_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  '3f13a00f-c14d-4958-97d1-4bd1346bca16';
export const QUOTE_NET_TOTAL_FIELD_UNIVERSAL_IDENTIFIER =
  'c9a98e03-1588-44f3-ac78-4d7a118399c8';
export const QUOTE_TAX_TOTAL_FIELD_UNIVERSAL_IDENTIFIER =
  'dfeb3700-e986-497b-9301-9bea436da417';
export const QUOTE_GROSS_TOTAL_FIELD_UNIVERSAL_IDENTIFIER =
  '7e2059eb-77c3-4a05-897a-cada6866d897';
export const QUOTE_HINT_FIELD_UNIVERSAL_IDENTIFIER =
  'b1651e60-8fa9-4ab4-98fa-043a35fed763';

export const QUOTE_STATUS = {
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  ACCEPTED: 'ACCEPTED',
  DECLINED: 'DECLINED',
} as const;

export default defineObject({
  universalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'quote',
  namePlural: 'quotes',
  labelSingular: 'Quote',
  labelPlural: 'Quotes',
  description: 'A quote for a deal, printed as a PDF from its line items',
  icon: 'IconFileInvoice',
  labelIdentifierFieldMetadataUniversalIdentifier:
    QUOTE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier:
        QUOTE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier:
        QUOTE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      description:
        'A draft is printed again when its texts change. Every other status freezes the PDF.',
      icon: 'IconProgress',
      defaultValue: `'${QUOTE_STATUS.DRAFT}'`,
      options: [
        {
          id: 'e2caa0cc-83f2-4333-92d6-5b63085bb1f6',
          value: QUOTE_STATUS.DRAFT,
          label: 'Entwurf',
          color: 'gray',
          position: 0,
        },
        {
          id: '2457e71d-1a84-4493-8601-d2b351db6b6e',
          value: QUOTE_STATUS.SENT,
          label: 'Versendet',
          color: 'blue',
          position: 1,
        },
        {
          id: 'ff296c04-439a-4af1-9f73-6e1da8ecf778',
          value: QUOTE_STATUS.ACCEPTED,
          label: 'Angenommen',
          color: 'green',
          position: 2,
        },
        {
          id: '02c4724d-f5ae-475a-abba-0c4bcfe635ba',
          value: QUOTE_STATUS.DECLINED,
          label: 'Abgelehnt',
          color: 'red',
          position: 3,
        },
      ],
    },
    {
      universalIdentifier:
        QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.FILES,
      name: 'file',
      label: 'PDF',
      description:
        'Set automatically',
      icon: 'IconFileTypePdf',
      universalSettings: { maxNumberOfValues: 1 },
    },
    {
      universalIdentifier:
        QUOTE_QUOTE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'quoteDate',
      label: 'Quote date',
      icon: 'IconCalendar',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_VALID_UNTIL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'validUntil',
      label: 'Valid until',
      icon: 'IconCalendarTime',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'recipient',
      label: 'Recipient',
      description:
        'Address as printed, one line each',
      icon: 'IconMapPin',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_SALUTATION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'salutation',
      label: 'Salutation',
      icon: 'IconMessage',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_INTRO_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'introText',
      label: 'Intro text',
      description:
        'Taken from the quote template when left empty',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_DELIVERY_TIME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'deliveryTime',
      label: 'Delivery time',
      description:
        'Taken from the quote template when left empty',
      icon: 'IconTruckDelivery',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_CLOSING_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'closingText',
      label: 'Closing text',
      description:
        'Taken from the quote template when left empty',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_NET_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'netTotal',
      label: 'Net total',
      description:
        'Set automatically',
      icon: 'IconSum',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_TAX_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'taxTotal',
      label: 'Tax',
      description:
        'Set automatically',
      icon: 'IconReceiptTax',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_GROSS_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'grossTotal',
      label: 'Gross total',
      description:
        'Set automatically',
      icon: 'IconCurrencyEuro',
      isNullable: true,
    },
    {
      universalIdentifier:
        QUOTE_HINT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'hint',
      label: 'Hint',
      description:
        'Why the PDF could not be printed or what is missing in it',
      icon: 'IconAlertTriangle',
      isNullable: true,
    },
  ],
});
