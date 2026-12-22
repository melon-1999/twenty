import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { QUOTE_UNIVERSAL_IDENTIFIER } from '../objects/quote.object';

export const OPPORTUNITY_ON_QUOTE_ID = 'dcf5a440-79e1-4543-99f7-ac53f4e27ce5';
export const QUOTES_ON_OPPORTUNITY_ID = '12e44d36-1a46-4585-b9d8-eb1cc02a17e0';

export default defineField({
  universalIdentifier: OPPORTUNITY_ON_QUOTE_ID,
  objectUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: QUOTES_ON_OPPORTUNITY_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'opportunityId',
  },
});
