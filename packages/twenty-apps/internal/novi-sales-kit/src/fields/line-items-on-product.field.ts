import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';
import {
  PRODUCT_ON_LINE_ITEM_ID,
  LINE_ITEMS_ON_PRODUCT_ID,
} from './product-on-line-item.field';

export default defineField({
  universalIdentifier: LINE_ITEMS_ON_PRODUCT_ID,
  objectUniversalIdentifier:
    PRODUCT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'lineItems',
  label: 'Line items',
  icon: 'IconListDetails',
  relationTargetObjectMetadataUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: PRODUCT_ON_LINE_ITEM_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
