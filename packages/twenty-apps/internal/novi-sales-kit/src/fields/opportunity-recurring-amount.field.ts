import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_RECURRING_AMOUNT_FIELD_ID = 'fa8e4e06-7af0-45a3-baaa-63e0d141e86f';

export default defineField({
  universalIdentifier: OPPORTUNITY_RECURRING_AMOUNT_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'recurringAmount',
  label: 'Recurring amount',
  description: 'Amount billed per billing interval',
  icon: 'IconRepeat',
  isNullable: true,
});
