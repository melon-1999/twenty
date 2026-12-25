import { defineObject, FieldType } from 'twenty-sdk/define';

export const REMINDER_EMAIL_UNIVERSAL_IDENTIFIER =
  '5dcb84b0-265c-4262-a370-03232224c06a';

export const REMINDER_EMAIL_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'ceabcd29-13cc-421c-bf37-665b252b6ff6';
export const REMINDER_EMAIL_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER =
  'cda6a084-5ca8-4689-b722-b5d01a9a310c';
export const REMINDER_EMAIL_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER =
  'b651b0aa-7314-40a0-b2e2-031d33a5607a';
export const REMINDER_EMAIL_BODY_DOCUMENT_FIELD_UNIVERSAL_IDENTIFIER =
  '9459bce9-2e89-4636-8591-5124b5ffb2d4';
export const REMINDER_EMAIL_SENDER_FIELD_UNIVERSAL_IDENTIFIER =
  'af09f1cd-d892-45ca-b40d-f84803981eed';

// Outbox like the sequence emails: the "Send task reminder" workflow sends
// one email per record, because an app function cannot use a mailbox itself.
export default defineObject({
  universalIdentifier: REMINDER_EMAIL_UNIVERSAL_IDENTIFIER,
  nameSingular: 'reminderEmail',
  namePlural: 'reminderEmails',
  labelSingular: 'Reminder email',
  labelPlural: 'Reminder emails',
  description: 'A daily task reminder handed over for sending',
  icon: 'IconBellRinging',
  // Same reason as for the sequence emails: a record is an email that goes out.
  disabledObjectPermissionActions: [
    'canCreateObjectRecords',
    'canUpdateObjectRecords',
  ],
  labelIdentifierFieldMetadataUniversalIdentifier:
    REMINDER_EMAIL_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: REMINDER_EMAIL_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: REMINDER_EMAIL_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'recipient',
      label: 'Recipient',
      icon: 'IconAt',
      isNullable: true,
    },
    {
      universalIdentifier: REMINDER_EMAIL_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'subject',
      label: 'Subject',
      icon: 'IconHeading',
      isNullable: true,
    },
    {
      universalIdentifier:
        REMINDER_EMAIL_BODY_DOCUMENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'bodyDocument',
      label: 'Body document',
      description: 'The email body in the format the email step expects',
      icon: 'IconCode',
      isNullable: true,
    },
    {
      universalIdentifier: REMINDER_EMAIL_SENDER_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'senderWorkspaceMemberId',
      label: 'Sender member ID',
      description: "The email goes out through this member's first mailbox",
      icon: 'IconUserCircle',
      isNullable: true,
    },
  ],
});
