import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';

export const SENDER_ON_SEQUENCE_ENROLLMENT_ID = '6b91582f-3c90-4fe0-99e8-5907522408d6';
export const SEQUENCE_ENROLLMENTS_ON_WORKSPACE_MEMBER_ID = 'f98d50d1-aacc-46c8-a3ac-cd9c4b4b1494';

export default defineField({
  universalIdentifier: SENDER_ON_SEQUENCE_ENROLLMENT_ID,
  objectUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'sender',
  label: 'Sender',
  icon: 'IconUserCircle',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: SEQUENCE_ENROLLMENTS_ON_WORKSPACE_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'senderId',
  },
});
