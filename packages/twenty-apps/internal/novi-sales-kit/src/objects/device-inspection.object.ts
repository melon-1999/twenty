import { defineObject, FieldType } from 'twenty-sdk/define';

export const DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER =
  '546fc384-ca87-4901-b9d3-22f9ea3e6ea5';

export const DEVICE_INSPECTION_NAME_FIELD_ID =
  '2593c0e9-8019-4fa1-ba44-f5eaf55545b5';
export const DEVICE_INSPECTION_DATE_FIELD_ID =
  '8ad573f5-9190-4aca-98a8-bf5d204d955b';
export const DEVICE_INSPECTION_TYPE_FIELD_ID =
  '621a6a73-02d1-4fce-95cd-b80ec0eae78c';
export const DEVICE_INSPECTION_INSPECTOR_NAME_FIELD_ID =
  'da36dc22-63c8-4395-bbc1-eaf11eb32367';
export const DEVICE_INSPECTION_RESULT_FIELD_ID =
  '88812fa8-8f26-45fe-88ca-625ed0d1fc29';
export const DEVICE_INSPECTION_NOTES_FIELD_ID =
  '1a95021a-7d12-4a44-8c7e-12b66dd7df57';
export const DEVICE_INSPECTION_PROTOCOL_FILE_FIELD_ID =
  '5eda9e23-7363-4301-9576-71ecf7bebcec';

export const INSPECTION_TYPE = {
  STK: 'STK',
  MAINTENANCE: 'MAINTENANCE',
  REPAIR: 'REPAIR',
} as const;

export const INSPECTION_RESULT = {
  PASSED: 'PASSED',
  DEFECTS: 'DEFECTS',
  LOCKED: 'LOCKED',
} as const;

export const INSPECTION_TYPE_LABEL: Record<string, string> = {
  [INSPECTION_TYPE.STK]: 'STK',
  [INSPECTION_TYPE.MAINTENANCE]: 'Wartung',
  [INSPECTION_TYPE.REPAIR]: 'Reparatur',
};

export default defineObject({
  universalIdentifier: DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER,
  nameSingular: 'deviceInspection',
  namePlural: 'deviceInspections',
  labelSingular: 'Inspection',
  labelPlural: 'Inspections',
  description:
    'An inspection, maintenance or repair of a device with its result',
  icon: 'IconClipboardCheck',
  labelIdentifierFieldMetadataUniversalIdentifier:
    DEVICE_INSPECTION_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: DEVICE_INSPECTION_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'Filled from type and date when left empty',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_INSPECTION_DATE_FIELD_ID,
      type: FieldType.DATE,
      name: 'inspectionDate',
      label: 'Inspection date',
      icon: 'IconCalendarCheck',
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_INSPECTION_TYPE_FIELD_ID,
      type: FieldType.SELECT,
      name: 'inspectionType',
      label: 'Inspection type',
      icon: 'IconCategory',
      isNullable: true,
      options: [
        {
          id: '9112a0e6-f931-4ffb-b303-2feea2f6e635',
          value: INSPECTION_TYPE.STK,
          label: INSPECTION_TYPE_LABEL.STK,
          color: 'blue',
          position: 0,
        },
        {
          id: 'c2e14da6-9fb9-4f41-81be-460030f3e454',
          value: INSPECTION_TYPE.MAINTENANCE,
          label: INSPECTION_TYPE_LABEL.MAINTENANCE,
          color: 'turquoise',
          position: 1,
        },
        {
          id: 'df4402c8-3dc9-4724-80ee-8604b0c60b78',
          value: INSPECTION_TYPE.REPAIR,
          label: INSPECTION_TYPE_LABEL.REPAIR,
          color: 'orange',
          position: 2,
        },
      ],
    },
    {
      universalIdentifier: DEVICE_INSPECTION_INSPECTOR_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'inspectorName',
      label: 'Inspector',
      icon: 'IconUser',
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_INSPECTION_RESULT_FIELD_ID,
      type: FieldType.SELECT,
      name: 'result',
      label: 'Result',
      description:
        'Only a passed STK moves the next inspection of the device on',
      icon: 'IconProgress',
      isNullable: true,
      options: [
        {
          id: '0a493a05-ce1b-4c9f-9c2c-936b806cd8a5',
          value: INSPECTION_RESULT.PASSED,
          label: 'Bestanden',
          color: 'green',
          position: 0,
        },
        {
          id: '9eac1cbb-a738-41a9-bf02-3902fa32f09b',
          value: INSPECTION_RESULT.DEFECTS,
          label: 'Mängel',
          color: 'orange',
          position: 1,
        },
        {
          id: '5d377fc0-8e14-41fb-9a48-a7d9eb7ad47d',
          value: INSPECTION_RESULT.LOCKED,
          label: 'Gesperrt',
          color: 'red',
          position: 2,
        },
      ],
    },
    {
      universalIdentifier: DEVICE_INSPECTION_NOTES_FIELD_ID,
      type: FieldType.TEXT,
      name: 'notes',
      label: 'Notes',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier: DEVICE_INSPECTION_PROTOCOL_FILE_FIELD_ID,
      type: FieldType.FILES,
      name: 'protocolFile',
      label: 'Protocol',
      icon: 'IconFileTypePdf',
      isNullable: true,
      universalSettings: { maxNumberOfValues: 10 },
    },
  ],
});
