import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { SALES_GOAL_UNIVERSAL_IDENTIFIER } from '../objects/sales-goal.object';

export const OWNER_ON_SALES_GOAL_ID = '4dcd90c0-8498-4027-9580-262f4d6f8ac5';
export const SALES_GOALS_ON_WORKSPACE_MEMBER_ID =
  'a655d03a-38e9-4c09-b474-e7a07ee2d18d';

export default defineField({
  universalIdentifier: OWNER_ON_SALES_GOAL_ID,
  objectUniversalIdentifier: SALES_GOAL_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'owner',
  label: 'Owner',
  description: 'Leave empty for a goal of the whole team',
  icon: 'IconUserCircle',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier:
    SALES_GOALS_ON_WORKSPACE_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'ownerId',
  },
});
