import { defineView, ViewType } from 'twenty-sdk/define';
import {
  QUOTE_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_LOGO_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_NUMBER_PREFIX_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_NEXT_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_TAX_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_VALIDITY_DAYS_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_LINE_ITEM_FIELDS_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER,
} from '../objects/quote-template.object';

export default defineView({
  universalIdentifier: 'e64789dd-66e7-463f-b6d0-1df5e14b4266',
  name: 'All Quote templates',
  objectUniversalIdentifier: QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '9f34699a-8928-4f15-9d6c-513138c1b7fe',
      fieldMetadataUniversalIdentifier:
        QUOTE_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'e62745af-573f-4f10-8aaf-2c51d78b1916',
      fieldMetadataUniversalIdentifier:
        QUOTE_TEMPLATE_LOGO_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '52fb6286-791d-4e8a-99b4-9eafa3febf92',
      fieldMetadataUniversalIdentifier:
        QUOTE_TEMPLATE_NUMBER_PREFIX_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '508fd39d-a1ae-4104-a846-63042094d22e',
      fieldMetadataUniversalIdentifier:
        QUOTE_TEMPLATE_NEXT_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '3c5a1f6d-ae36-4e4c-8405-3398df1b6fed',
      fieldMetadataUniversalIdentifier:
        QUOTE_TEMPLATE_TAX_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: 'e0c22526-1ad6-462b-b04a-1b1b35c603a9',
      fieldMetadataUniversalIdentifier:
        QUOTE_TEMPLATE_VALIDITY_DAYS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: 'e532cb20-08ad-4739-bde4-398ad42cabf4',
      fieldMetadataUniversalIdentifier:
        QUOTE_TEMPLATE_LINE_ITEM_FIELDS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 240,
    },
  ],
});
