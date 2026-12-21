import { defineObject, FieldType } from 'twenty-sdk/define';

export const SALES_NOTIFICATION_UNIVERSAL_IDENTIFIER =
  '9e038be2-ef30-46ac-a929-9191d449bb39';

export const SALES_NOTIFICATION_NAME_FIELD_ID =
  'e48542bb-eb03-4cd6-9199-033dee6c69e2';
export const SALES_NOTIFICATION_READ_AT_FIELD_ID =
  '1c6e06b0-dfe9-45da-8130-2d503d06803b';
export const SALES_NOTIFICATION_KIND_FIELD_ID =
  '18001831-bc2d-4fe3-8e18-6b8ea82af7e1';
export const SALES_NOTIFICATION_RECIPIENT_FIELD_ID =
  '8b40077a-b6eb-4332-85c9-3565d959ce61';

export const NOTIFICATION_KIND = {
  DEAL_CHANGED: 'DEAL_CHANGED',
  ASSIGNED: 'ASSIGNED',
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  REPLY_EXPECTED: 'REPLY_EXPECTED',
} as const;

export type NotificationKind =
  (typeof NOTIFICATION_KIND)[keyof typeof NOTIFICATION_KIND];

export default defineObject({
  universalIdentifier: SALES_NOTIFICATION_UNIVERSAL_IDENTIFIER,
  nameSingular: 'salesNotification',
  namePlural: 'salesNotifications',
  labelSingular: 'Notification',
  labelPlural: 'Notifications',
  description:
    'A note for one team member about a change, an assignment or an email waiting for an answer',
  icon: 'IconBell',
  labelIdentifierFieldMetadataUniversalIdentifier:
    SALES_NOTIFICATION_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: SALES_NOTIFICATION_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Title',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '8854554b-ec08-4576-a1e6-2a7c0e147cda',
      type: FieldType.TEXT,
      name: 'body',
      label: 'Text',
      icon: 'IconAlignLeft',
      isNullable: true,
    },
    {
      universalIdentifier: SALES_NOTIFICATION_RECIPIENT_FIELD_ID,
      type: FieldType.TEXT,
      name: 'recipientId',
      label: 'Recipient ID',
      description: 'ID of the team member the notification is for',
      icon: 'IconUser',
    },
    {
      universalIdentifier: SALES_NOTIFICATION_KIND_FIELD_ID,
      type: FieldType.SELECT,
      name: 'kind',
      label: 'Kind',
      icon: 'IconCategory',
      isNullable: true,
      options: [
        {
          id: '13664f44-10df-4426-8469-2f84aa8886da',
          value: NOTIFICATION_KIND.DEAL_CHANGED,
          label: 'Deal geändert',
          position: 0,
          color: 'blue',
        },
        {
          id: '299a6542-1b54-4cba-80f9-9d378e5bd8af',
          value: NOTIFICATION_KIND.ASSIGNED,
          label: 'Zugewiesen',
          position: 1,
          color: 'green',
        },
        {
          id: '1be969e2-aa01-4285-9e28-dbe911547f18',
          value: NOTIFICATION_KIND.TASK_ASSIGNED,
          label: 'Neue Aufgabe',
          position: 2,
          color: 'purple',
        },
        {
          id: '913640b6-2f4a-4e76-b942-8bbe53508169',
          value: NOTIFICATION_KIND.REPLY_EXPECTED,
          label: 'Antwort erwartet',
          position: 3,
          color: 'orange',
        },
      ],
    },
    {
      universalIdentifier: '8fb164ee-191c-4254-895a-abf300c58bde',
      type: FieldType.TEXT,
      name: 'recordObject',
      label: 'Record object',
      description:
        'Object of the record the notification opens, for example opportunity',
      icon: 'IconBox',
      isNullable: true,
    },
    {
      universalIdentifier: '3e30b5dd-cf60-476c-8f66-22a09d28534e',
      type: FieldType.TEXT,
      name: 'recordId',
      label: 'Record ID',
      icon: 'IconLink',
      isNullable: true,
    },
    {
      universalIdentifier: SALES_NOTIFICATION_READ_AT_FIELD_ID,
      type: FieldType.DATE_TIME,
      name: 'readAt',
      label: 'Read at',
      icon: 'IconEye',
      isNullable: true,
    },
  ],
});
