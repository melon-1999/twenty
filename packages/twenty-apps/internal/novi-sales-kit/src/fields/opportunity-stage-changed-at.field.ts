import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_STAGE_CHANGED_AT_FIELD_ID =
  '83db1b39-8a69-48c8-8b3a-7cdd781e7871';

export default defineField({
  universalIdentifier: OPPORTUNITY_STAGE_CHANGED_AT_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'stageChangedAt',
  label: 'Stage changed at',
  description: 'Set automatically when the deal moves to another stage',
  icon: 'IconClockPlay',
  isNullable: true,
});
