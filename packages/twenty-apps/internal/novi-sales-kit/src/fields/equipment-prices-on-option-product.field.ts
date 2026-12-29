import { defineField, FieldType, RelationType } from 'twenty-sdk/define';
import { EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER } from '../objects/equipment-price.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';
import {
  OPTION_PRODUCT_ON_EQUIPMENT_PRICE_ID,
  EQUIPMENT_PRICES_ON_OPTION_PRODUCT_ID,
} from './option-product-on-equipment-price.field';

export default defineField({
  universalIdentifier: EQUIPMENT_PRICES_ON_OPTION_PRODUCT_ID,
  objectUniversalIdentifier: PRODUCT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'equipmentPricesAsOption',
  label: 'Prices per bed',
  icon: 'IconReceiptEuro',
  relationTargetObjectMetadataUniversalIdentifier:
    EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    OPTION_PRODUCT_ON_EQUIPMENT_PRICE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
