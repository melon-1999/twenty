import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { PIPELINE_UNIVERSAL_IDENTIFIER } from '../objects/pipeline.object';
import {
  OPPORTUNITIES_ON_PIPELINE_ID,
  PIPELINE_ON_OPPORTUNITY_ID,
} from './pipeline-on-opportunity.field';

export default defineField({
  universalIdentifier: OPPORTUNITIES_ON_PIPELINE_ID,
  objectUniversalIdentifier: PIPELINE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'opportunities',
  label: 'Opportunities',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: PIPELINE_ON_OPPORTUNITY_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
