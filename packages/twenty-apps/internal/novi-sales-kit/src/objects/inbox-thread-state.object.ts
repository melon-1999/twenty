import { defineObject, FieldType } from 'twenty-sdk/define';

export const INBOX_THREAD_STATE_UNIVERSAL_IDENTIFIER = 'f5c18d3f-4792-4bdb-8e2b-b3debd463619';

export const INBOX_THREAD_STATE_NAME_FIELD_ID = '5211ff57-5e6d-4306-a8bc-1c91f585c5ff';
export const INBOX_THREAD_STATE_THREAD_ID_FIELD_ID = 'f2975976-5a90-4740-ad71-68ed9d7c407d';
export const INBOX_THREAD_STATE_MEMBER_ID_FIELD_ID = '352cd416-0ed8-4ea4-a7b1-6d2c6fee98d5';
export const INBOX_THREAD_STATE_IS_ARCHIVED_FIELD_ID = '08832870-ac60-47f9-bf86-64d490220cea';
export const INBOX_THREAD_STATE_LABEL_FIELD_ID = 'e023aae9-aee2-4736-ae11-e5d635c701b8';
export const INBOX_THREAD_STATE_READ_AT_FIELD_ID = '2c625d87-fe67-4cb0-a07e-d42e5eb141c1';

// One record per team member and thread, written by the sales inbox page.
export default defineObject({
  universalIdentifier: INBOX_THREAD_STATE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'inboxThreadState',
  namePlural: 'inboxThreadStates',
  labelSingular: 'Inbox thread state',
  labelPlural: 'Inbox thread states',
  description: 'Read time, archive and label of an email thread for one team member',
  icon: 'IconMailCog',
  labelIdentifierFieldMetadataUniversalIdentifier: INBOX_THREAD_STATE_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: INBOX_THREAD_STATE_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Subject',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: INBOX_THREAD_STATE_THREAD_ID_FIELD_ID,
      type: FieldType.TEXT,
      name: 'messageThreadId',
      label: 'Thread ID',
      icon: 'IconMessages',
    },
    {
      universalIdentifier: INBOX_THREAD_STATE_MEMBER_ID_FIELD_ID,
      type: FieldType.TEXT,
      name: 'memberId',
      label: 'Member ID',
      icon: 'IconUserCircle',
    },
    {
      universalIdentifier: INBOX_THREAD_STATE_IS_ARCHIVED_FIELD_ID,
      type: FieldType.BOOLEAN,
      name: 'isArchived',
      label: 'Archived',
      icon: 'IconArchive',
      defaultValue: false,
    },
    {
      universalIdentifier: INBOX_THREAD_STATE_LABEL_FIELD_ID,
      type: FieldType.TEXT,
      name: 'label',
      label: 'Label',
      icon: 'IconTag',
      isNullable: true,
    },
    {
      universalIdentifier: INBOX_THREAD_STATE_READ_AT_FIELD_ID,
      type: FieldType.DATE_TIME,
      name: 'readAt',
      label: 'Read at',
      icon: 'IconEye',
      isNullable: true,
    },
  ],
});
