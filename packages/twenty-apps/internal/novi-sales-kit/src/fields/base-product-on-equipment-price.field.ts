import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER } from '../objects/equipment-price.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';

export const BASE_PRODUCT_ON_EQUIPMENT_PRICE_ID =
  '4aeeb297-7f20-455f-995f-c6fec68881e3';
export const EQUIPMENT_PRICES_ON_BASE_PRODUCT_ID =
  'dd1ae559-c9dc-4df3-9062-8893abed8a3d';

export default defineField({
  universalIdentifier: BASE_PRODUCT_ON_EQUIPMENT_PRICE_ID,
  objectUniversalIdentifier: EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'baseProduct',
  label: 'Bed',
  icon: 'IconBed',
  relationTargetObjectMetadataUniversalIdentifier: PRODUCT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    EQUIPMENT_PRICES_ON_BASE_PRODUCT_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'baseProductId',
  },
});
