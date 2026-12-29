import { defineView, ViewType } from 'twenty-sdk/define';
import { BASE_PRODUCT_ON_EQUIPMENT_PRICE_ID } from '../fields/base-product-on-equipment-price.field';
import { OPTION_PRODUCT_ON_EQUIPMENT_PRICE_ID } from '../fields/option-product-on-equipment-price.field';
import {
  EQUIPMENT_PRICE_ALLOWED_FRAME_COLORS_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_ALLOWED_UPHOLSTERY_COLORS_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_ALLOWED_WIDTHS_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_CATEGORY_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_IS_AVAILABLE_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_IS_INCLUDED_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_SURCHARGE_FIELD_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
} from '../objects/equipment-price.object';

export default defineView({
  universalIdentifier: 'c5b6443d-d0ed-466b-8b96-435aea237a00',
  name: 'All Equipment prices',
  objectUniversalIdentifier: EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '683d6a7d-24ff-44db-b43f-1c5ff41656c5',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 240,
    },
    {
      universalIdentifier: 'd56309ea-9fac-4489-bbf3-55e28277287a',
      fieldMetadataUniversalIdentifier: BASE_PRODUCT_ON_EQUIPMENT_PRICE_ID,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'f8d21c20-cbab-48bd-a044-2e370745d382',
      fieldMetadataUniversalIdentifier: OPTION_PRODUCT_ON_EQUIPMENT_PRICE_ID,
      position: 2,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'ca77db46-6216-492a-a2dd-d3ef425cbd71',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_SURCHARGE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '99ba970b-8074-4197-9ca7-bf3f4038ff69',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_IS_INCLUDED_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: 'f38618d9-f853-4a07-b814-557b7ce733a0',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_IS_AVAILABLE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: 'd3b942ad-1146-4d03-81e3-f7e2e655e9cf',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_CATEGORY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '6b4b45c6-1416-4218-b3f3-5835e822d561',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_ALLOWED_WIDTHS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 7,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '03634ede-3391-4693-a720-8d436252688c',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_ALLOWED_FRAME_COLORS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'cf473ad1-3aa4-4003-a2df-9aee418bf7be',
      fieldMetadataUniversalIdentifier:
        EQUIPMENT_PRICE_ALLOWED_UPHOLSTERY_COLORS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 9,
      isVisible: true,
      size: 180,
    },
  ],
});
