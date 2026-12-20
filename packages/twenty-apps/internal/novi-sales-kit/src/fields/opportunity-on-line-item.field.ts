import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';

export const OPPORTUNITY_ON_LINE_ITEM_ID = '8e05648a-73b2-494d-9a41-2f3aa492b3a2';
export const LINE_ITEMS_ON_OPPORTUNITY_ID = '91f2c17c-55fa-42c7-b020-e3dcccb69d9c';

export default defineField({
  universalIdentifier: OPPORTUNITY_ON_LINE_ITEM_ID,
  objectUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Opportunity',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: LINE_ITEMS_ON_OPPORTUNITY_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'opportunityId',
  },
});
