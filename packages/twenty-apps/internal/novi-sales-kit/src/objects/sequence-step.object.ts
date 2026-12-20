import { defineObject, FieldType } from 'twenty-sdk/define';

export const SEQUENCE_STEP_UNIVERSAL_IDENTIFIER =
  'ce307194-1215-40ed-8b71-b3e58f842c74';

export const SEQUENCE_STEP_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '4f564427-1a90-49e2-961c-f8c48d4a3c63';
export const SEQUENCE_STEP_POSITION_FIELD_UNIVERSAL_IDENTIFIER =
  '72c8e235-0ca8-4068-aa03-73b5713cf047';
export const SEQUENCE_STEP_DELAY_DAYS_FIELD_UNIVERSAL_IDENTIFIER =
  '42dba18f-62a8-4f13-860c-ad5b996c59c1';
export const SEQUENCE_STEP_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER =
  '3bbddc75-a25a-4077-8fab-8f7615ff25c0';
export const SEQUENCE_STEP_BODY_FIELD_UNIVERSAL_IDENTIFIER =
  '99b6d7e9-8233-4e1d-aa30-47ccc1f25d99';

export default defineObject({
  universalIdentifier: SEQUENCE_STEP_UNIVERSAL_IDENTIFIER,
  nameSingular: 'sequenceStep',
  namePlural: 'sequenceSteps',
  labelSingular: 'Sequence step',
  labelPlural: 'Sequence steps',
  description: 'One email of a sequence and the wait before it',
  icon: 'IconListNumbers',
  labelIdentifierFieldMetadataUniversalIdentifier:
    SEQUENCE_STEP_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: SEQUENCE_STEP_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: SEQUENCE_STEP_POSITION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'stepOrder',
      label: 'Order',
      description: 'Steps are sent from the lowest to the highest number',
      icon: 'IconSortAscendingNumbers',
      defaultValue: 1,
    },
    {
      universalIdentifier: SEQUENCE_STEP_DELAY_DAYS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'delayDays',
      label: 'Wait (days)',
      description:
        'Days to wait after the previous email, or after enrollment for the first one',
      icon: 'IconClock',
      defaultValue: 0,
    },
    {
      universalIdentifier: SEQUENCE_STEP_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'subject',
      label: 'Subject',
      icon: 'IconHeading',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_STEP_BODY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'body',
      label: 'Body',
      description:
        'Placeholders: {{firstName}}, {{lastName}}, {{companyName}}',
      icon: 'IconAlignLeft',
      isNullable: true,
      universalSettings: { displayedMaxRows: 12 },
    },
  ],
});
