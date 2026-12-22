import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';

export const PRODUCT_ON_DEVICE_ID = 'fcb14171-f4e6-4c67-a4b5-e38ae6c03550';
export const DEVICES_ON_PRODUCT_ID = '38769f83-3a8b-41e8-8e3a-d48d67ed7dfd';

export default defineField({
  universalIdentifier: PRODUCT_ON_DEVICE_ID,
  objectUniversalIdentifier:
    DEVICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'product',
  label: 'Product',
  icon: 'IconBox',
  relationTargetObjectMetadataUniversalIdentifier:
    PRODUCT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: DEVICES_ON_PRODUCT_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'productId',
  },
});
