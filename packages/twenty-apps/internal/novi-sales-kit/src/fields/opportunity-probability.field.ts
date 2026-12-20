import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_PROBABILITY_FIELD_ID = 'fb9b7fc5-ebf8-487d-a418-78a58b3532c1';

export default defineField({
  universalIdentifier: OPPORTUNITY_PROBABILITY_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'probability',
  label: 'Probability (%)',
  description: 'Chance to win the deal, preset from the stage and editable',
  icon: 'IconPercentage',
  isNullable: true,
});
