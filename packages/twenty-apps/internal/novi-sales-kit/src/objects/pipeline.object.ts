import { defineObject, FieldType } from 'twenty-sdk/define';

export const PIPELINE_UNIVERSAL_IDENTIFIER =
  '4e16cd0c-e07b-4a9c-8abc-74e3ac74185e';

export const PIPELINE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'f3315563-f135-4e68-b6bd-c30165925844';
export const PIPELINE_STAGES_FIELD_UNIVERSAL_IDENTIFIER =
  '2b7ecc7c-c018-4af6-93cc-aa3ec7d9261a';
export const PIPELINE_KEY_FIELD_UNIVERSAL_IDENTIFIER =
  '03a903f8-30e5-4bd9-9245-e0ff6269e4a5';
export const PIPELINE_VIEW_ID_FIELD_UNIVERSAL_IDENTIFIER =
  'a6614656-26ca-41c0-af4c-f54bbbaccba5';

export default defineObject({
  universalIdentifier: PIPELINE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'pipeline',
  namePlural: 'pipelines',
  labelSingular: 'Pipeline',
  labelPlural: 'Pipelines',
  description:
    'A sales process of its own with its own stages and its own board',
  icon: 'IconLayoutKanban',
  labelIdentifierFieldMetadataUniversalIdentifier:
    PIPELINE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: PIPELINE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: PIPELINE_STAGES_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'stages',
      label: 'Stages',
      description:
        'The stages in order, separated by commas. A renamed stage counts as a new one.',
      icon: 'IconListNumbers',
    },
    {
      universalIdentifier: PIPELINE_KEY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'key',
      label: 'Key',
      description: 'Set automatically, do not change',
      icon: 'IconKey',
    },
    {
      universalIdentifier: PIPELINE_VIEW_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'viewId',
      label: 'Board',
      description: 'Set automatically, do not change',
      icon: 'IconLayoutKanban',
    },
  ],
});
