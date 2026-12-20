import { defineView, ViewType } from 'twenty-sdk/define';
import {
  PIPELINE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  PIPELINE_STAGES_FIELD_UNIVERSAL_IDENTIFIER,
  PIPELINE_UNIVERSAL_IDENTIFIER,
} from '../objects/pipeline.object';

export default defineView({
  universalIdentifier: '41f7bdbf-7d03-4c77-a58c-f20990165eb7',
  name: 'All Pipelines',
  objectUniversalIdentifier: PIPELINE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '806e642a-c52a-4ac8-808a-55ea34080cba',
      fieldMetadataUniversalIdentifier:
        PIPELINE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '09674351-4d83-4e9a-9249-7a93febc6eb3',
      fieldMetadataUniversalIdentifier:
        PIPELINE_STAGES_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 480,
    },
  ],
});
