import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const TITLE_ON_PERSON_FIELD_ID = '7999f33f-92e7-4f39-ba4b-6258cfc730aa';

export default defineField({
  universalIdentifier: TITLE_ON_PERSON_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.TEXT,
  name: 'title',
  label: 'Title',
  description: 'Academic title, for example Dr. or Prof. Dr.',
  icon: 'IconCertificate',
  isNullable: true,
});
