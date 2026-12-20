import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';
import { SEQUENCE_STEP_UNIVERSAL_IDENTIFIER } from '../objects/sequence-step.object';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';
import { SEQUENCE_ON_SEQUENCE_STEP_ID, STEPS_ON_SEQUENCE_ID } from './sequence-on-sequence-step.field';

export default defineField({
  universalIdentifier: STEPS_ON_SEQUENCE_ID,
  objectUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'steps',
  label: 'Steps',
  icon: 'IconListNumbers',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_STEP_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: SEQUENCE_ON_SEQUENCE_STEP_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
