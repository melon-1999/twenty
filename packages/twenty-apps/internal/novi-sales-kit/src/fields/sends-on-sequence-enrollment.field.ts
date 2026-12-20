import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';
import { SEQUENCE_SEND_UNIVERSAL_IDENTIFIER } from '../objects/sequence-send.object';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';
import { ENROLLMENT_ON_SEQUENCE_SEND_ID, SENDS_ON_SEQUENCE_ENROLLMENT_ID } from './enrollment-on-sequence-send.field';

export default defineField({
  universalIdentifier: SENDS_ON_SEQUENCE_ENROLLMENT_ID,
  objectUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'sends',
  label: 'Emails',
  icon: 'IconSend',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: ENROLLMENT_ON_SEQUENCE_SEND_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
