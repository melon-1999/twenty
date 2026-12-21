import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const PERSON_SEQUENCE_OPT_OUT_FIELD_ID =
  '274c7571-c6d4-47e5-a694-e4fab5f50bdd';

export default defineField({
  universalIdentifier: PERSON_SEQUENCE_OPT_OUT_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.BOOLEAN,
  name: 'sequenceOptOut',
  label: 'No sequence emails',
  description:
    'Set when the person unsubscribed through a sequence email; sequences skip them',
  icon: 'IconMailOff',
  defaultValue: false,
});
