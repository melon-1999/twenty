import { defineObject, FieldType } from 'twenty-sdk/define';

export const SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER =
  '39a498cc-2df7-4d5e-8254-66ba4c2f1d45';

export const SEQUENCE_ENROLLMENT_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '95b210a8-6b1f-4e9f-9267-5b59d6e0a38f';
export const SEQUENCE_ENROLLMENT_STATUS_FIELD_UNIVERSAL_IDENTIFIER =
  '18687113-ca57-466c-8cad-10aa7ec71fd2';
export const SEQUENCE_ENROLLMENT_SENT_STEPS_FIELD_UNIVERSAL_IDENTIFIER =
  '6084f928-9bbb-4b41-95b7-6190c962784b';
export const SEQUENCE_ENROLLMENT_NEXT_SEND_AT_FIELD_UNIVERSAL_IDENTIFIER =
  'e65a06ea-4833-4bb3-b258-a8483a910290';
export const SEQUENCE_ENROLLMENT_LAST_SENT_AT_FIELD_UNIVERSAL_IDENTIFIER =
  'd746916a-3e95-46f1-8896-6d6253882629';
export const SEQUENCE_ENROLLMENT_LAST_STEP_ID_FIELD_UNIVERSAL_IDENTIFIER =
  '8f6f69d9-7455-4032-a09d-b8b48e96915b';
export const SEQUENCE_ENROLLMENT_LAST_STEP_ORDER_FIELD_UNIVERSAL_IDENTIFIER =
  'bf6c3790-c2a6-49e0-96ec-1a666c0cf533';
export const SEQUENCE_ENROLLMENT_FAILURE_COUNT_FIELD_UNIVERSAL_IDENTIFIER =
  '46ed27e9-ee25-45de-8693-1eaf04302bae';

export const SEQUENCE_ENROLLMENT_STATUS_OPTIONS = [
  {
    id: '9b21f443-3f95-4491-8661-adb59257963e',
    value: 'ACTIVE',
    label: 'Aktiv',
    position: 0,
    color: 'blue',
  },
  {
    id: '3bd0241b-8f67-4599-ac7a-63223927c428',
    value: 'COMPLETED',
    label: 'Abgeschlossen',
    position: 1,
    color: 'green',
  },
  {
    id: '47b5d199-f3bc-4241-8ace-bafe8cffea06',
    value: 'REPLIED',
    label: 'Beantwortet',
    position: 2,
    color: 'turquoise',
  },
  {
    id: 'f24165a7-d038-4b80-815e-1dfec61fe23f',
    value: 'PAUSED',
    label: 'Pausiert',
    position: 3,
    color: 'gray',
  },
  {
    id: '752bb35c-c07a-4d4b-8ec0-a2644a5ddd27',
    value: 'FAILED',
    label: 'Fehlgeschlagen',
    position: 4,
    color: 'red',
  },
  {
    id: '4e30a7cd-dada-4157-9612-a244e987e65b',
    value: 'UNSUBSCRIBED',
    label: 'Abgemeldet',
    position: 5,
    color: 'orange',
  },
] as const;

export default defineObject({
  universalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'sequenceEnrollment',
  namePlural: 'sequenceEnrollments',
  labelSingular: 'Sequence enrollment',
  labelPlural: 'Sequence enrollments',
  description: 'A person going through a sequence',
  icon: 'IconUserPlus',
  labelIdentifierFieldMetadataUniversalIdentifier:
    SEQUENCE_ENROLLMENT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: SEQUENCE_ENROLLMENT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier:
        SEQUENCE_ENROLLMENT_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      description: 'Set to paused to hold the sequence for this person',
      icon: 'IconProgress',
      defaultValue: "'ACTIVE'",
      options: [...SEQUENCE_ENROLLMENT_STATUS_OPTIONS],
    },
    {
      universalIdentifier:
        SEQUENCE_ENROLLMENT_SENT_STEPS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'sentSteps',
      label: 'Emails sent',
      description: 'Set automatically',
      icon: 'IconMailCheck',
      defaultValue: 0,
    },
    {
      universalIdentifier:
        SEQUENCE_ENROLLMENT_NEXT_SEND_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'nextSendAt',
      label: 'Next email at',
      description: 'Set automatically',
      icon: 'IconCalendarClock',
      isNullable: true,
    },
    {
      universalIdentifier:
        SEQUENCE_ENROLLMENT_LAST_SENT_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'lastSentAt',
      label: 'Last email at',
      description: 'Set automatically',
      icon: 'IconCalendarCheck',
      isNullable: true,
    },
    {
      universalIdentifier:
        SEQUENCE_ENROLLMENT_LAST_STEP_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'lastStepId',
      label: 'Last step ID',
      description: 'Set automatically',
      icon: 'IconListNumbers',
      isNullable: true,
    },
    {
      universalIdentifier:
        SEQUENCE_ENROLLMENT_LAST_STEP_ORDER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'lastStepOrder',
      label: 'Last step order',
      description: 'Set automatically',
      icon: 'IconListNumbers',
      isNullable: true,
    },
    {
      universalIdentifier:
        SEQUENCE_ENROLLMENT_FAILURE_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'failureCount',
      label: 'Failed attempts',
      description: 'Set automatically',
      icon: 'IconAlertTriangle',
      defaultValue: 0,
    },
  ],
});
