import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_SCORE_FIELD_ID = 'f94caafc-3684-40ac-8c68-cc89e4cf0d24';

export default defineField({
  universalIdentifier: OPPORTUNITY_SCORE_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'score',
  label: 'Score',
  icon: 'IconFlame',
  description: 'Set automatically from 0 to 100; higher means more promising',
  isNullable: true,
});
