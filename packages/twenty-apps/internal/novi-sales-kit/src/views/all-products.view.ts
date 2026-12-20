import { defineView, ViewType } from 'twenty-sdk/define';
import {
  PRODUCT_CODE_FIELD_UNIVERSAL_IDENTIFIER,
  PRODUCT_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
  PRODUCT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
  PRODUCT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  PRODUCT_PRICE_FIELD_UNIVERSAL_IDENTIFIER,
  PRODUCT_UNIVERSAL_IDENTIFIER,
} from '../objects/product.object';

export default defineView({
  universalIdentifier: '91768754-694c-4737-9244-934a5d313f5a',
  name: 'All Products',
  objectUniversalIdentifier: PRODUCT_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '02d2c2de-292d-4118-8504-8923858f6000',
      fieldMetadataUniversalIdentifier: PRODUCT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '1c6dabb1-5ad7-442f-a3aa-21871cb43daa',
      fieldMetadataUniversalIdentifier: PRODUCT_CODE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '76efa551-1e93-43df-86c3-b0f16e5e0226',
      fieldMetadataUniversalIdentifier: PRODUCT_PRICE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'b3d342af-cd7f-4903-a152-212be2be1109',
      fieldMetadataUniversalIdentifier: PRODUCT_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 100,
    },
    {
      universalIdentifier: 'dceb81d5-beec-4a41-9f69-be83ea8e55d8',
      fieldMetadataUniversalIdentifier: PRODUCT_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 280,
    },
  ],
});
