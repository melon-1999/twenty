import { defineObject, FieldType } from 'twenty-sdk/define';

export const SEQUENCE_SEND_UNIVERSAL_IDENTIFIER =
  '5aaa2507-5f27-466f-8e91-45e9ef4d891e';

export const SEQUENCE_SEND_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '3a3fbf72-11f9-44a3-9421-830ee0381ae6';
export const SEQUENCE_SEND_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER =
  '346449d5-a30e-49bf-9a76-e9d8728c61b5';
export const SEQUENCE_SEND_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER =
  '6d6825d8-f7b7-43c3-87e3-ebe905d91ff5';
export const SEQUENCE_SEND_BODY_DOCUMENT_FIELD_UNIVERSAL_IDENTIFIER =
  '71ff960f-4d45-47d8-bb03-03179412f308';
export const SEQUENCE_SEND_SENDER_FIELD_UNIVERSAL_IDENTIFIER =
  '9ea16296-231d-471d-bb73-fa9d05cca854';
export const SEQUENCE_SEND_STEP_ORDER_FIELD_UNIVERSAL_IDENTIFIER =
  '44941f6d-644c-44cd-8685-e1f784dac42a';

// Outbox: the "Send sequence email" workflow sends one email per record
// created here, because an app function cannot send through a mailbox itself.
export const SEQUENCE_SEND_IN_REPLY_TO_FIELD_UNIVERSAL_IDENTIFIER =
  'edfd8d3f-5eba-4d23-a586-c7faad40bc68';

export const SEQUENCE_SEND_TRACKING_FIELD_UNIVERSAL_IDENTIFIER =
  '9c17804b-12d0-4834-905a-5f35bf5bbf18';
export const SEQUENCE_SEND_TRACKED_LINKS_FIELD_UNIVERSAL_IDENTIFIER =
  '8248e15a-b0ff-4572-9194-710d8a10c6de';
export const SEQUENCE_SEND_OPENED_AT_FIELD_UNIVERSAL_IDENTIFIER =
  '064b2fcd-6064-4270-bced-3f5da95557d5';
export const SEQUENCE_SEND_OPEN_COUNT_FIELD_UNIVERSAL_IDENTIFIER =
  'd22194db-092c-483a-a6ca-adb1cb026424';
export const SEQUENCE_SEND_CLICKED_AT_FIELD_UNIVERSAL_IDENTIFIER =
  'c1948ae8-1915-4bab-a788-58a55beba7d1';
export const SEQUENCE_SEND_CLICK_COUNT_FIELD_UNIVERSAL_IDENTIFIER =
  '05ee7365-36ca-46f1-8d1a-fbca35b6ea79';

export const SEQUENCE_SEND_STATUS_FIELD_UNIVERSAL_IDENTIFIER =
  'fb98fb78-08ae-416f-a558-2776406483f4';
export const SEQUENCE_SEND_STEP_ID_FIELD_UNIVERSAL_IDENTIFIER =
  '2f851308-5f03-4a39-a5c6-405987841a88';
export const SEQUENCE_SEND_HEADER_MESSAGE_ID_FIELD_UNIVERSAL_IDENTIFIER =
  'fda97c55-cf21-4a44-8dda-c764321ac1a9';

export const SEQUENCE_SEND_STATUS = {
  PENDING: 'PENDING',
  SENT: 'SENT',
  FAILED: 'FAILED',
} as const;

export default defineObject({
  universalIdentifier: SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
  nameSingular: 'sequenceSend',
  namePlural: 'sequenceSends',
  labelSingular: 'Sequence email',
  labelPlural: 'Sequence emails',
  description: 'An email a sequence handed over for sending',
  icon: 'IconSend',
  // Every record created here leaves through the mailbox it names, so only the
  // app itself may write them, whatever a member's role grants.
  disabledObjectPermissionActions: [
    'canCreateObjectRecords',
    'canUpdateObjectRecords',
  ],
  labelIdentifierFieldMetadataUniversalIdentifier:
    SEQUENCE_SEND_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: SEQUENCE_SEND_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'recipient',
      label: 'Recipient',
      icon: 'IconAt',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'subject',
      label: 'Subject',
      icon: 'IconHeading',
      isNullable: true,
    },
    {
      universalIdentifier:
        SEQUENCE_SEND_BODY_DOCUMENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'bodyDocument',
      label: 'Body document',
      description: 'The email body in the format the email step expects',
      icon: 'IconCode',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_SENDER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'senderWorkspaceMemberId',
      label: 'Sender member ID',
      description: "The email goes out through this member's first mailbox",
      icon: 'IconUserCircle',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_STEP_ORDER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'stepOrder',
      label: 'Step',
      icon: 'IconListNumbers',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_IN_REPLY_TO_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'inReplyTo',
      label: 'In reply to',
      description:
        'Message ID of the email this one answers, so it stays in the same thread',
      icon: 'IconArrowBackUp',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_TRACKING_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'tracking',
      label: 'Tracking',
      description: 'What this email measures, from the consent at sending time',
      icon: 'IconEye',
      isNullable: true,
      options: [
        {
          id: 'fcc027c2-6ec0-4804-96f5-99e7db16500e',
          value: 'ALL',
          label: 'Öffnungen und Klicks',
          position: 0,
          color: 'green',
        },
        {
          id: 'b91323cd-dae3-48e8-8a1b-6ba5db00f513',
          value: 'CLICKS',
          label: 'Nur Klicks',
          position: 1,
          color: 'blue',
        },
        {
          id: '6ef4b34e-fe9a-4ffe-a0c7-a5b8503861a3',
          value: 'NONE',
          label: 'Kein Tracking',
          position: 2,
          color: 'gray',
        },
      ],
    },
    {
      universalIdentifier:
        SEQUENCE_SEND_TRACKED_LINKS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'trackedLinks',
      label: 'Tracked links',
      description:
        'The original link targets, so click links cannot redirect elsewhere',
      icon: 'IconLink',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_OPENED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'openedAt',
      label: 'First opened',
      icon: 'IconMailOpened',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_OPEN_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'openCount',
      label: 'Opens',
      icon: 'IconEye',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_CLICKED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'clickedAt',
      label: 'First clicked',
      icon: 'IconClick',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_CLICK_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'clickCount',
      label: 'Clicks',
      icon: 'IconPointer',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_SEND_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'sendStatus',
      label: 'Send status',
      description: 'Set automatically once the mailbox accepted the email or not',
      icon: 'IconProgressCheck',
      isNullable: true,
      options: [
        {
          id: 'eded15a4-1fc5-4ed8-bf11-d780b4a1c672',
          value: SEQUENCE_SEND_STATUS.PENDING,
          label: 'Wird gesendet',
          position: 0,
          color: 'blue',
        },
        {
          id: 'dfae1d6c-064f-42ff-99e3-a08f2670f69b',
          value: SEQUENCE_SEND_STATUS.SENT,
          label: 'Gesendet',
          position: 1,
          color: 'green',
        },
        {
          id: 'ef751782-e8fc-4974-8b77-fedd4389f5d0',
          value: SEQUENCE_SEND_STATUS.FAILED,
          label: 'Fehlgeschlagen',
          position: 2,
          color: 'red',
        },
      ],
    },
    {
      universalIdentifier: SEQUENCE_SEND_STEP_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'stepId',
      label: 'Step ID',
      icon: 'IconListNumbers',
      isNullable: true,
    },
    {
      universalIdentifier:
        SEQUENCE_SEND_HEADER_MESSAGE_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'headerMessageId',
      label: 'Message ID',
      description: 'What a later email of the sequence replies to',
      icon: 'IconMail',
      isNullable: true,
    },
  ],
});
