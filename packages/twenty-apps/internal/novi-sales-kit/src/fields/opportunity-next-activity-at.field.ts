import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_NEXT_ACTIVITY_AT_FIELD_ID =
  '04518ea7-3f08-4c24-a77c-e0cdcd2a9ee6';

export default defineField({
  universalIdentifier: OPPORTUNITY_NEXT_ACTIVITY_AT_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'nextActivityAt',
  label: 'Next activity',
  description: 'Set automatically; due date of the next open task on the deal',
  icon: 'IconCalendarClock',
  isNullable: true,
});
