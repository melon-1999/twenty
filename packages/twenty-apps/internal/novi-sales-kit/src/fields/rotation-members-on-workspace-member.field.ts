import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { ROTATION_MEMBER_UNIVERSAL_IDENTIFIER } from '../objects/rotation-member.object';
import {
  MEMBER_ON_ROTATION_MEMBER_ID,
  ROTATION_MEMBERS_ON_WORKSPACE_MEMBER_ID,
} from './member-on-rotation-member.field';

export default defineField({
  universalIdentifier: ROTATION_MEMBERS_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'rotationMemberships',
  label: 'Lead rotation',
  icon: 'IconArrowsShuffle',
  relationTargetObjectMetadataUniversalIdentifier: ROTATION_MEMBER_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: MEMBER_ON_ROTATION_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
