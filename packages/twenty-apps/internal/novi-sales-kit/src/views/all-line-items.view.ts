import { defineView, ViewType } from 'twenty-sdk/define';
import { OPPORTUNITY_ON_LINE_ITEM_ID } from '../fields/opportunity-on-line-item.field';
import { PRODUCT_ON_LINE_ITEM_ID } from '../fields/product-on-line-item.field';
import {
  LINE_ITEM_DISCOUNT_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
  LINE_ITEM_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LINE_ITEM_QUANTITY_FIELD_UNIVERSAL_IDENTIFIER,
  LINE_ITEM_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
  LINE_ITEM_UNIT_PRICE_FIELD_UNIVERSAL_IDENTIFIER,
  LINE_ITEM_UNIVERSAL_IDENTIFIER,
} from '../objects/line-item.object';

export default defineView({
  universalIdentifier: 'a1446f16-3d82-4dc7-9cf9-98af7199017b',
  name: 'All Line items',
  objectUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '481a4294-88d3-4977-adea-f95b037a69e4',
      fieldMetadataUniversalIdentifier: LINE_ITEM_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '414ac9ff-451d-415d-b574-54d3693abd8d',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_ON_LINE_ITEM_ID,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '01b3025e-7589-43b8-b9b2-83932bbb246c',
      fieldMetadataUniversalIdentifier: PRODUCT_ON_LINE_ITEM_ID,
      position: 2,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'c7975698-a8b6-4a89-be91-b4c566f7e754',
      fieldMetadataUniversalIdentifier: LINE_ITEM_QUANTITY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: 'd5cc2079-d102-4723-8954-b1c10b2ad54b',
      fieldMetadataUniversalIdentifier: LINE_ITEM_UNIT_PRICE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'e9cbd7cc-d201-42e6-8195-62d9846edfc4',
      fieldMetadataUniversalIdentifier: LINE_ITEM_DISCOUNT_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '56776785-218c-42be-b75e-d2f78eb4ddf1',
      fieldMetadataUniversalIdentifier: LINE_ITEM_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 140,
    },
  ],
});
