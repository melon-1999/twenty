import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const NOTE_IS_PINNED_FIELD_ID = '4d392095-ceea-4f68-820d-aa1537713376';

export default defineField({
  universalIdentifier: NOTE_IS_PINNED_FIELD_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier,
  type: FieldType.BOOLEAN,
  name: 'isPinned',
  label: 'Pinned',
  description: 'Pinned notes show at the top of the deal overview',
  icon: 'IconPin',
  defaultValue: false,
});
