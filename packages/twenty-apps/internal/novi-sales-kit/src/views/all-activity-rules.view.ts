import { defineView, ViewType } from 'twenty-sdk/define';
import {
  ACTIVITY_RULE_ACTIVITY_TYPE_FIELD_ID,
  ACTIVITY_RULE_IS_ACTIVE_FIELD_ID,
  ACTIVITY_RULE_REQUIRED_FIELDS_FIELD_ID,
  ACTIVITY_RULE_UNIVERSAL_IDENTIFIER,
} from '../objects/activity-rule.object';

export default defineView({
  universalIdentifier: '16f6d3ac-c53b-47df-8500-9cc3e7779054',
  name: 'All activity rules',
  objectUniversalIdentifier: ACTIVITY_RULE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconChecklist',
  position: 0,
  fields: [
    {
      universalIdentifier: 'efcbbc09-e48e-43bb-a9cd-6b2c13d101d6',
      fieldMetadataUniversalIdentifier: ACTIVITY_RULE_ACTIVITY_TYPE_FIELD_ID,
      position: 1,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'b03b59e9-7ae3-4a30-9aab-5630a2efb198',
      fieldMetadataUniversalIdentifier: ACTIVITY_RULE_REQUIRED_FIELDS_FIELD_ID,
      position: 0,
      isVisible: true,
      size: 320,
    },
    {
      universalIdentifier: '9f5d87a3-4fc4-430e-a5f7-a89e2ce29df8',
      fieldMetadataUniversalIdentifier: ACTIVITY_RULE_IS_ACTIVE_FIELD_ID,
      position: 2,
      isVisible: true,
      size: 90,
    },
  ],
});
