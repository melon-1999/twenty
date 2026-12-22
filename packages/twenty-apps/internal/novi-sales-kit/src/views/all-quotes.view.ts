import { defineView, ViewType } from 'twenty-sdk/define';
import { OPPORTUNITY_ON_QUOTE_ID } from '../fields/opportunity-on-quote.field';
import {
  QUOTE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_GROSS_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_QUOTE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_VALID_UNTIL_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_HINT_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_UNIVERSAL_IDENTIFIER,
} from '../objects/quote.object';

export default defineView({
  universalIdentifier: '08c7062f-170d-4947-8ee7-1c5e6ea952da',
  name: 'All Quotes',
  objectUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '6d6e0d77-4305-4bb7-a2fa-550957b32289',
      fieldMetadataUniversalIdentifier:
        QUOTE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '6bf8497a-c383-4f7c-9575-181bf5fc1ad0',
      fieldMetadataUniversalIdentifier:
        OPPORTUNITY_ON_QUOTE_ID,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '05523242-b752-4b31-94aa-564befd2557e',
      fieldMetadataUniversalIdentifier:
        QUOTE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '2a0a96c6-23e0-4fe6-a90f-d692d0edd687',
      fieldMetadataUniversalIdentifier:
        QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'a0b023c0-5a88-4eab-9cd4-0daafb41a21b',
      fieldMetadataUniversalIdentifier:
        QUOTE_GROSS_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '76d81052-9cfd-44e7-a046-e09a559759df',
      fieldMetadataUniversalIdentifier:
        QUOTE_QUOTE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '564c0564-5654-4787-9a97-ddffab5bc2bb',
      fieldMetadataUniversalIdentifier:
        QUOTE_VALID_UNTIL_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '9a94357d-40bb-4219-931c-0909101916d7',
      fieldMetadataUniversalIdentifier:
        QUOTE_HINT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 7,
      isVisible: true,
      size: 220,
    },
  ],
});
