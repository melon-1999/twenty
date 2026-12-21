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

export default defineObject({
  universalIdentifier: SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
  nameSingular: 'sequenceSend',
  namePlural: 'sequenceSends',
  labelSingular: 'Sequence email',
  labelPlural: 'Sequence emails',
  description: 'An email a sequence handed over for sending',
  icon: 'IconSend',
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
      description: 'The email goes out through this member\'s first mailbox',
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
      description: 'Message ID of the email this one answers, so it stays in the same thread',
      icon: 'IconArrowBackUp',
      isNullable: true,
    },
  ],
});
