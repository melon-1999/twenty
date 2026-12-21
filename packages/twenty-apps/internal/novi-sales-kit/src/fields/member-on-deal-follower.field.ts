import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER } from '../objects/deal-follower.object';

export const MEMBER_ON_DEAL_FOLLOWER_ID = '47951a1b-3cde-44ca-93a3-ff894739a033';
export const FOLLOWED_DEALS_ON_WORKSPACE_MEMBER_ID = 'd367ae51-ace5-496c-82d9-f430081ad06c';

export default defineField({
  universalIdentifier: MEMBER_ON_DEAL_FOLLOWER_ID,
  objectUniversalIdentifier: DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'member',
  label: 'Team member',
  icon: 'IconUserCircle',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: FOLLOWED_DEALS_ON_WORKSPACE_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'memberId',
  },
});
