import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';
import { SENDER_ON_SEQUENCE_ENROLLMENT_ID, SEQUENCE_ENROLLMENTS_ON_WORKSPACE_MEMBER_ID } from './sender-on-sequence-enrollment.field';

export default defineField({
  universalIdentifier: SEQUENCE_ENROLLMENTS_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'sentSequenceEnrollments',
  label: 'Sent sequence enrollments',
  icon: 'IconMailForward',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: SENDER_ON_SEQUENCE_ENROLLMENT_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
