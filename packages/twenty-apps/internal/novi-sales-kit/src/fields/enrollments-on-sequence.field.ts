import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';
import { SEQUENCE_ON_SEQUENCE_ENROLLMENT_ID, ENROLLMENTS_ON_SEQUENCE_ID } from './sequence-on-sequence-enrollment.field';

export default defineField({
  universalIdentifier: ENROLLMENTS_ON_SEQUENCE_ID,
  objectUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'enrollments',
  label: 'Enrollments',
  icon: 'IconUserPlus',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: SEQUENCE_ON_SEQUENCE_ENROLLMENT_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
