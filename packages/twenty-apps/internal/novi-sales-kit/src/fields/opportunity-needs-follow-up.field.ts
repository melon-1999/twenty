import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID =
  'e231489c-73b4-4722-9b2d-8f6a7e33b16c';

export default defineField({
  universalIdentifier: OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.BOOLEAN,
  name: 'needsFollowUp',
  label: 'Needs follow-up',
  description:
    'Set when the opportunity has not changed for 14 days, or the days set in the stage rules',
  icon: 'IconAlarm',
  defaultValue: false,
});
