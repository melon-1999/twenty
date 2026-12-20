import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';

export const PERSON_ON_SEQUENCE_ENROLLMENT_ID = '1a6bddcb-0543-4a36-8d18-86ca386d6f5b';
export const SEQUENCE_ENROLLMENTS_ON_PERSON_ID = '4a25f73c-cc90-4ac5-9edb-f777974c1ac0';

export default defineField({
  universalIdentifier: PERSON_ON_SEQUENCE_ENROLLMENT_ID,
  objectUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'person',
  label: 'Person',
  icon: 'IconUser',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: SEQUENCE_ENROLLMENTS_ON_PERSON_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'personId',
  },
});
