import { defineObject, FieldType } from 'twenty-sdk/define';

export const SEQUENCE_UNIVERSAL_IDENTIFIER =
  'da4155fe-65f8-4dea-bde4-d94ea56de8df';

export const SEQUENCE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '7a1286e9-7c7a-4490-927d-0e2cd8f3c571';
export const SEQUENCE_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER =
  'ad38fbe5-5115-4903-ad12-445577871660';
export const SEQUENCE_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER =
  'b12acac3-60d4-48fd-982f-ee2c6d9c38c3';
export const SEQUENCE_IS_TEMPLATE_FIELD_UNIVERSAL_IDENTIFIER =
  'b85aeb0f-8256-4248-b319-6d278dd451c4';

export default defineObject({
  universalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'sequence',
  namePlural: 'sequences',
  labelSingular: 'Sequence',
  labelPlural: 'Sequences',
  description: 'A series of emails sent to a person until they reply',
  icon: 'IconMailForward',
  labelIdentifierFieldMetadataUniversalIdentifier:
    SEQUENCE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: SEQUENCE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: SEQUENCE_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      description: 'An inactive sequence sends nothing; its enrollments wait',
      icon: 'IconCheck',
      defaultValue: true,
    },
    {
      universalIdentifier: SEQUENCE_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'description',
      label: 'Description',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier: SEQUENCE_IS_TEMPLATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isTemplate',
      label: 'Template',
      description: 'A template is copied with the command Copy sequence and never sends itself',
      icon: 'IconTemplate',
      defaultValue: false,
    },
  ],
});
