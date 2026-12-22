import { defineObject, FieldType } from 'twenty-sdk/define';

export const DEVICE_UNIVERSAL_IDENTIFIER =
  '0ea278e3-10e9-4d78-8509-e052bf09cf4f';

export const DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '35590481-dd34-4629-b90e-61263b5b5742';
export const DEVICE_SERIAL_NUMBER_FIELD_UNIVERSAL_IDENTIFIER =
  '9a528fc3-bab4-4616-a0d1-10581ca2b92d';
export const DEVICE_MANUFACTURER_FIELD_UNIVERSAL_IDENTIFIER =
  '155ad308-bf21-4777-a3f4-6812cc4bef55';
export const DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER =
  '8c94f41a-35a5-4b03-bc60-f4527629d7e9';
export const DEVICE_LOCATION_FIELD_UNIVERSAL_IDENTIFIER =
  '6ab93940-77ba-4dbc-9859-af4ab1a75db5';
export const DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER =
  '14506d4d-3a73-4a5f-8dd0-67b28da4079b';
export const DEVICE_LAST_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER =
  'bef9be73-ea69-4584-bc74-f7752bbd6c60';
export const DEVICE_INSPECTION_INTERVAL_FIELD_UNIVERSAL_IDENTIFIER =
  '542d5e62-f47d-43b3-afb8-37bb0da92fe5';
export const DEVICE_NEXT_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER =
  '215df0e6-71d0-4492-82da-47296c1f7e57';
export const DEVICE_REMINDED_FOR_DATE_FIELD_UNIVERSAL_IDENTIFIER =
  '89aae4fa-9e44-4566-a077-5651fa80713c';

export const DEVICE_STATUS = {
  IN_USE: 'IN_USE',
  DECOMMISSIONED: 'DECOMMISSIONED',
} as const;

export default defineObject({
  universalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'device',
  namePlural: 'devices',
  labelSingular: 'Device',
  labelPlural: 'Devices',
  description: 'A device at a customer, with its inspection dates and repairs',
  icon: 'IconTools',
  labelIdentifierFieldMetadataUniversalIdentifier:
    DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description:
        'Filled from product and serial number when left empty',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: DEVICE_SERIAL_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'serialNumber',
      label: 'Serial number',
      icon: 'IconBarcode',
    },
    {
      universalIdentifier: DEVICE_MANUFACTURER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'manufacturer',
      label: 'Manufacturer',
      description:
        'For devices of other makers that are not in the product list',
      icon: 'IconBuildingFactory',
    },
    {
      universalIdentifier: DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      description:
        'Only devices in use are reminded of an inspection',
      icon: 'IconProgress',
      defaultValue: `'${DEVICE_STATUS.IN_USE}'`,
      options: [
        {
          id: '015a539d-e677-40f2-940e-f0ece016b1af',
          value: DEVICE_STATUS.IN_USE,
          label: 'In Betrieb',
          color: 'green',
          position: 0,
        },
        {
          id: '4d01999c-f665-4418-8dbf-63f46151f413',
          value: DEVICE_STATUS.DECOMMISSIONED,
          label: 'Außer Betrieb',
          color: 'gray',
          position: 1,
        },
      ],
    },
    {
      universalIdentifier: DEVICE_LOCATION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'location',
      label: 'Location',
      description:
        'Room or branch where the device stands',
      icon: 'IconMapPin',
    },
    {
      universalIdentifier: DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'purchaseDate',
      label: 'Purchase date',
      icon: 'IconCalendarEvent',
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_LAST_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'lastInspectionDate',
      label: 'Last inspection',
      description:
        'Entering a date moves the next inspection on by the interval',
      icon: 'IconCalendarCheck',
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_INSPECTION_INTERVAL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'inspectionIntervalMonths',
      label: 'Inspection interval (months)',
      icon: 'IconCalendarRepeat',
      defaultValue: 12,
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_NEXT_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'nextInspectionDate',
      label: 'Next inspection',
      description:
        'Last inspection, or else purchase date, plus the interval. Can be typed over, for example with the date on the sticker.',
      icon: 'IconCalendarDue',
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_REMINDED_FOR_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'inspectionRemindedForDate',
      label: 'Reminded for',
      description:
        'Inspection date the reminder task was created for, so it is created only once',
      icon: 'IconBell',
      isNullable: true,
    },
  ],
});
