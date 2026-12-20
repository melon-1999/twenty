import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { PIPELINE_UNIVERSAL_IDENTIFIER } from '../objects/pipeline.object';

export const PIPELINE_ON_OPPORTUNITY_ID = 'd3779861-408f-4b64-8961-96a69be71a19';
export const OPPORTUNITIES_ON_PIPELINE_ID =
  'd01ce483-84f5-4bc6-b5fb-61550447f616';

export default defineField({
  universalIdentifier: PIPELINE_ON_OPPORTUNITY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'pipeline',
  label: 'Pipeline',
  description: 'Empty for the standard pipeline. Follows the stage.',
  icon: 'IconLayoutKanban',
  relationTargetObjectMetadataUniversalIdentifier:
    PIPELINE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    OPPORTUNITIES_ON_PIPELINE_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'pipelineId',
  },
});
