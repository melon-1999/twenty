import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { ROTATION_MEMBER_UNIVERSAL_IDENTIFIER } from '../objects/rotation-member.object';

export const MEMBER_ON_ROTATION_MEMBER_ID = 'ba78850e-f5ff-4a15-91c3-19421ded1051';
export const ROTATION_MEMBERS_ON_WORKSPACE_MEMBER_ID = '65a933f5-2436-4269-b553-98f9e97fc2df';

export default defineField({
  universalIdentifier: MEMBER_ON_ROTATION_MEMBER_ID,
  objectUniversalIdentifier: ROTATION_MEMBER_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'member',
  label: 'Team member',
  icon: 'IconUserCircle',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: ROTATION_MEMBERS_ON_WORKSPACE_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'memberId',
  },
});
