import { defineObject, FieldType } from 'twenty-sdk/define';
import {
  ACTIVITY_TYPE_OPTIONS,
  DEFAULT_ACTIVITY_TYPE,
} from '../fields/task-activity-type.field';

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


export const SEQUENCE_STEP_TYPE_FIELD_UNIVERSAL_IDENTIFIER =
  '59445388-27a7-4182-af83-973bb8e6bc66';
export const SEQUENCE_STEP_REPLY_IN_THREAD_FIELD_UNIVERSAL_IDENTIFIER =
  '0a00c43a-e71b-4614-80f5-9edc43c44842';
export const SEQUENCE_STEP_ACTIVITY_TYPE_FIELD_UNIVERSAL_IDENTIFIER =
  '179062eb-f5b0-4cd8-866a-dc21f0cae1e6';

export const SEQUENCE_STEP_TYPE = { EMAIL: 'EMAIL', TASK: 'TASK' } as const;

const ACTIVITY_TYPE_OPTION_IDS = [
  'e58217c3-d7b2-4c76-bfae-c63ce3c492fb',
  '9e554ab6-4d33-4139-8414-5be6a9bebe19',
  'ae0812ac-5a66-4697-9809-45c6bfc549da',
  'f8f62a14-58d4-49dc-a69c-b8a004263fa9',
  '1afb49f0-586e-4d15-8479-eeb74d6a202d',
  '146ef2be-0427-489c-a87b-1eb7f37d1e7a',
];

export default defineObject({
  universalIdentifier: SEQUENCE_STEP_UNIVERSAL_IDENTIFIER,
  nameSingular: 'sequenceStep',
  namePlural: 'sequenceSteps',
  labelSingular: 'Sequence step',
  labelPlural: 'Sequence steps',
  description: 'One email or activity of a sequence and the wait before it',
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
    {
      universalIdentifier: SEQUENCE_STEP_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'stepType',
      label: 'Step type',
      description: 'An email goes out by itself; an activity lands with the sender, titled with the subject',
      icon: 'IconCategory',
      defaultValue: `'${SEQUENCE_STEP_TYPE.EMAIL}'`,
      options: [
        { id: '24240877-17cb-4e82-a2b4-392383578a46', value: SEQUENCE_STEP_TYPE.EMAIL, label: 'E-Mail', position: 0, color: 'sky' },
        { id: '89c4f251-0719-4dc3-bf10-51d90bcabb9c', value: SEQUENCE_STEP_TYPE.TASK, label: 'Aktivität', position: 1, color: 'green' },
      ],
    },
    {
      universalIdentifier: SEQUENCE_STEP_REPLY_IN_THREAD_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'replyInThread',
      label: 'Reply in same thread',
      description: 'Sends the email as a reply to the previous email of the sequence',
      icon: 'IconArrowBackUp',
      defaultValue: false,
    },
    {
      universalIdentifier: SEQUENCE_STEP_ACTIVITY_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'activityType',
      label: 'Activity type',
      description: 'For an activity step',
      icon: 'IconCheckbox',
      defaultValue: `'${DEFAULT_ACTIVITY_TYPE}'`,
      options: ACTIVITY_TYPE_OPTIONS.map((option, index) => ({
        ...option,
        id: ACTIVITY_TYPE_OPTION_IDS[index],
      })),
    },
  ],
});
