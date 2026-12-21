import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_REPLY_STATUS_FIELD_ID =
  '7bfecc4a-b21e-4d25-9509-2801f22925bc';

export const REPLY_STATUS = { AWAITING_REPLY: 'AWAITING_REPLY' } as const;

export default defineField({
  universalIdentifier: OPPORTUNITY_REPLY_STATUS_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'replyStatus',
  label: 'Reply',
  description:
    'Set while the last email of the contact person in a thread of the last 30 days is unanswered',
  icon: 'IconMailQuestion',
  isNullable: true,
  options: [
    {
      id: 'd787f7f0-7490-426d-9fba-1186625e9a13',
      value: REPLY_STATUS.AWAITING_REPLY,
      label: 'Antworten?',
      position: 0,
      color: 'orange',
    },
  ],
});
