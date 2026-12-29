import { defineField, FieldType, RelationType } from 'twenty-sdk/define';
import { EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER } from '../objects/equipment-price.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';
import {
  BASE_PRODUCT_ON_EQUIPMENT_PRICE_ID,
  EQUIPMENT_PRICES_ON_BASE_PRODUCT_ID,
} from './base-product-on-equipment-price.field';

export default defineField({
  universalIdentifier: EQUIPMENT_PRICES_ON_BASE_PRODUCT_ID,
  objectUniversalIdentifier: PRODUCT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'equipmentPrices',
  label: 'Equipment prices',
  icon: 'IconReceiptEuro',
  relationTargetObjectMetadataUniversalIdentifier:
    EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    BASE_PRODUCT_ON_EQUIPMENT_PRICE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
