import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { SEQUENCE_SEND_UNIVERSAL_IDENTIFIER } from '../objects/sequence-send.object';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';

export const ENROLLMENT_ON_SEQUENCE_SEND_ID = '2e9d4c45-8fe2-4997-bbed-52555d3001a4';
export const SENDS_ON_SEQUENCE_ENROLLMENT_ID = 'd20c5d8b-7d5f-4800-9e7d-5fc920718417';

export default defineField({
  universalIdentifier: ENROLLMENT_ON_SEQUENCE_SEND_ID,
  objectUniversalIdentifier: SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'enrollment',
  label: 'Enrollment',
  icon: 'IconUserPlus',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: SENDS_ON_SEQUENCE_ENROLLMENT_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'enrollmentId',
  },
});
