import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER } from '../objects/equipment-price.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';

export const OPTION_PRODUCT_ON_EQUIPMENT_PRICE_ID =
  'd5bef156-2dd3-4122-b52b-531ba92620b3';
export const EQUIPMENT_PRICES_ON_OPTION_PRODUCT_ID =
  'caecb35b-715e-4960-aee6-cc0c9c9545b8';

export default defineField({
  universalIdentifier: OPTION_PRODUCT_ON_EQUIPMENT_PRICE_ID,
  objectUniversalIdentifier: EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'optionProduct',
  label: 'Option',
  icon: 'IconBox',
  relationTargetObjectMetadataUniversalIdentifier: PRODUCT_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    EQUIPMENT_PRICES_ON_OPTION_PRODUCT_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'optionProductId',
  },
});
