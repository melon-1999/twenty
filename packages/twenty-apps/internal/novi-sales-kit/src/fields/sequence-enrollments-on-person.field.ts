import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';
import { PERSON_ON_SEQUENCE_ENROLLMENT_ID, SEQUENCE_ENROLLMENTS_ON_PERSON_ID } from './person-on-sequence-enrollment.field';

export default defineField({
  universalIdentifier: SEQUENCE_ENROLLMENTS_ON_PERSON_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.RELATION,
  name: 'sequenceEnrollments',
  label: 'Sequence enrollments',
  icon: 'IconMailForward',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: PERSON_ON_SEQUENCE_ENROLLMENT_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
