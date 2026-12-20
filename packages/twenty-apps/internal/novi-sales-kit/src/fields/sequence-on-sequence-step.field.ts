import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { SEQUENCE_STEP_UNIVERSAL_IDENTIFIER } from '../objects/sequence-step.object';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';

export const SEQUENCE_ON_SEQUENCE_STEP_ID = '02a22281-0c5c-4562-827c-b644cde2ef1f';
export const STEPS_ON_SEQUENCE_ID = '002a6244-7541-46d7-897f-ed0aa7f509a6';

export default defineField({
  universalIdentifier: SEQUENCE_ON_SEQUENCE_STEP_ID,
  objectUniversalIdentifier: SEQUENCE_STEP_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'sequence',
  label: 'Sequence',
  icon: 'IconMailForward',
  relationTargetObjectMetadataUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: STEPS_ON_SEQUENCE_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'sequenceId',
  },
});
