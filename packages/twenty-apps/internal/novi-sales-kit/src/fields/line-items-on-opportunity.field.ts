import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';
import {
  OPPORTUNITY_ON_LINE_ITEM_ID,
  LINE_ITEMS_ON_OPPORTUNITY_ID,
} from './opportunity-on-line-item.field';

export default defineField({
  universalIdentifier: LINE_ITEMS_ON_OPPORTUNITY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'lineItems',
  label: 'Line items',
  icon: 'IconListDetails',
  relationTargetObjectMetadataUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_ON_LINE_ITEM_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
