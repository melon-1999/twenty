import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';

export const PRODUCT_ON_LINE_ITEM_ID = '692011d8-923d-49bf-a188-78dff46fba96';
export const LINE_ITEMS_ON_PRODUCT_ID = '05108fc2-9eef-4f44-ba48-d0f06c87bc1e';

export default defineField({
  universalIdentifier: PRODUCT_ON_LINE_ITEM_ID,
  objectUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'product',
  label: 'Product',
  icon: 'IconBox',
  relationTargetObjectMetadataUniversalIdentifier:
    PRODUCT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: LINE_ITEMS_ON_PRODUCT_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'productId',
  },
});
