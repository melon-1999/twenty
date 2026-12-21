import { defineView, ViewType } from 'twenty-sdk/define';
import {
  STAGE_REQUIREMENT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
  STAGE_REQUIREMENT_REQUIRED_FIELDS_FIELD_UNIVERSAL_IDENTIFIER,
  STAGE_REQUIREMENT_STAGE_FIELD_UNIVERSAL_IDENTIFIER,
  STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER,
} from '../objects/stage-requirement.object';

export default defineView({
  universalIdentifier: '5539312a-0579-4cd6-99d6-0a9125a59a7d',
  name: 'All Required fields',
  objectUniversalIdentifier: STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '4ab2b21b-1870-4687-9e52-c7d4d59d5aef',
      fieldMetadataUniversalIdentifier: STAGE_REQUIREMENT_STAGE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '5b619807-f53b-4aa1-a6bd-cdc30b54cf4d',
      fieldMetadataUniversalIdentifier: STAGE_REQUIREMENT_REQUIRED_FIELDS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 360,
    },
    {
      universalIdentifier: '640045bd-7977-4895-b5b2-bfaf72fb7c55',
      fieldMetadataUniversalIdentifier: STAGE_REQUIREMENT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 90,
    },
  ],
});
