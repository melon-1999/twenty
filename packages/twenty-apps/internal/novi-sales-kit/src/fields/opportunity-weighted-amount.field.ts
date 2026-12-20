import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_WEIGHTED_AMOUNT_FIELD_ID = '39e3f8a2-badc-4c86-a681-b68da67613f0';

export default defineField({
  universalIdentifier: OPPORTUNITY_WEIGHTED_AMOUNT_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'weightedAmount',
  label: 'Weighted amount',
  description: 'Amount times probability, set automatically',
  icon: 'IconScale',
  isNullable: true,
});
