import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { SALES_GOAL_UNIVERSAL_IDENTIFIER } from '../objects/sales-goal.object';
import {
  OWNER_ON_SALES_GOAL_ID,
  SALES_GOALS_ON_WORKSPACE_MEMBER_ID,
} from './owner-on-sales-goal.field';

export default defineField({
  universalIdentifier: SALES_GOALS_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'salesGoals',
  label: 'Sales goals',
  icon: 'IconTarget',
  relationTargetObjectMetadataUniversalIdentifier:
    SALES_GOAL_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OWNER_ON_SALES_GOAL_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
