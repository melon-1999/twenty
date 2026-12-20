import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';

export const SEQUENCE_ON_SEQUENCE_ENROLLMENT_ID = 'd96faa39-37f4-4c6a-b970-10a7777ca696';
export const ENROLLMENTS_ON_SEQUENCE_ID = '3b50483d-30d7-4def-8877-430fecd2fc10';

export default defineField({
  universalIdentifier: SEQUENCE_ON_SEQUENCE_ENROLLMENT_ID,
  objectUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'sequence',
  label: 'Sequence',
  icon: 'IconMailForward',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: ENROLLMENTS_ON_SEQUENCE_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'sequenceId',
  },
});
