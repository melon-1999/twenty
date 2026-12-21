import { defineObject, FieldType } from 'twenty-sdk/define';

export const STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER =
  'ba325468-080a-4616-aeea-4c81fb673b33';

export const STAGE_REQUIREMENT_STAGE_FIELD_UNIVERSAL_IDENTIFIER =
  'bb4de9a6-a70f-4973-a55b-c837555f8711';
export const STAGE_REQUIREMENT_REQUIRED_FIELDS_FIELD_UNIVERSAL_IDENTIFIER =
  '2f4b7afc-d03e-4834-80a7-eab4f8e05a58';
export const STAGE_REQUIREMENT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER =
  '27627881-51aa-4357-832c-a91995bb60ec';

export const STAGE_REQUIREMENT_IS_HINT_ONLY_FIELD_UNIVERSAL_IDENTIFIER =
  '08d7415e-5f96-426a-a289-8adc2d82ce57';
export const STAGE_REQUIREMENT_STALE_AFTER_DAYS_FIELD_UNIVERSAL_IDENTIFIER =
  '56c4b3c0-94c0-4f95-9c3b-30a5c292a508';

export default defineObject({
  universalIdentifier: STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'stageRequirement',
  namePlural: 'stageRequirements',
  labelSingular: 'Stage rule',
  labelPlural: 'Stage rules',
  description:
    'Per stage: deal fields that must be filled before a deal may move in, and days until a deal counts as stale',
  icon: 'IconListCheck',
  labelIdentifierFieldMetadataUniversalIdentifier:
    STAGE_REQUIREMENT_STAGE_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: STAGE_REQUIREMENT_STAGE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'stage',
      label: 'Stage',
      icon: 'IconProgress',
      description:
        'Name of the stage as shown on the board, for example Angebot, or Alle for every stage',
    },
    {
      universalIdentifier:
        STAGE_REQUIREMENT_REQUIRED_FIELDS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'requiredFields',
      label: 'Fields',
      icon: 'IconForms',
      description:
        'Deal fields separated by commas, for example Betrag, Abschlussdatum, Ansprechpartner',
    },
    {
      universalIdentifier:
        STAGE_REQUIREMENT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCheck',
      defaultValue: true,
    },
    {
      universalIdentifier:
        STAGE_REQUIREMENT_IS_HINT_ONLY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isHintOnly',
      label: 'Only a hint',
      description:
        'Marks the fields as important: the deal overview lists them while empty, but the stage change is not blocked',
      icon: 'IconBulb',
      defaultValue: false,
    },
    {
      universalIdentifier:
        STAGE_REQUIREMENT_STALE_AFTER_DAYS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'staleAfterDays',
      label: 'Follow up after days',
      description:
        'Days without a change after which an open deal in this stage gets the follow-up mark; empty means 14',
      icon: 'IconHourglassLow',
      isNullable: true,
    },
  ],
});
