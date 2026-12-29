import {
  defineView,
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_ON_QUOTE_ID } from '../fields/opportunity-on-quote.field';
import {
  QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_GROSS_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_QUOTE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_STATUS,
  QUOTE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  QUOTE_UNIVERSAL_IDENTIFIER,
  QUOTE_VALID_UNTIL_FIELD_UNIVERSAL_IDENTIFIER,
} from '../objects/quote.object';

const COLUMNS = [
  [
    '2ab93cff-67f4-4275-9ef9-e1d48e27a3f6',
    QUOTE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
    200,
  ],
  ['86198958-14bf-4ba8-b5e5-d4a6b7702bb4', OPPORTUNITY_ON_QUOTE_ID, 200],
  [
    'dcd40ccc-eb6a-45ea-9acd-8ed9a5198f79',
    QUOTE_VALID_UNTIL_FIELD_UNIVERSAL_IDENTIFIER,
    130,
  ],
  [
    '074e2d16-50fc-4133-9acd-39347242d107',
    QUOTE_GROSS_TOTAL_FIELD_UNIVERSAL_IDENTIFIER,
    130,
  ],
  [
    '4d0d0f5e-0d16-47b1-ad8f-a34bf0e07b69',
    QUOTE_QUOTE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
    130,
  ],
  [
    'e9e228b1-a9da-4e7c-a300-5564871e8d30',
    QUOTE_FILE_FIELD_UNIVERSAL_IDENTIFIER,
    180,
  ],
] as const;

export default defineView({
  universalIdentifier: 'eb02ff0a-395e-492e-82ec-cd80bf342ae1',
  name: 'Open quotes',
  objectUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconCalendarTime',
  position: 1,
  fields: COLUMNS.map(
    (
      [universalIdentifier, fieldMetadataUniversalIdentifier, size],
      position,
    ) => ({
      universalIdentifier,
      fieldMetadataUniversalIdentifier,
      position,
      isVisible: true,
      size,
    }),
  ),
  filters: [
    {
      universalIdentifier: '8f7e12c7-dac9-4db2-8ec9-7f281c41245f',
      fieldMetadataUniversalIdentifier: QUOTE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      operand: ViewFilterOperand.IS,
      value: [QUOTE_STATUS.SENT],
    },
  ],
  sorts: [
    {
      universalIdentifier: '3c124845-4603-4620-ae8f-18b0c7187f05',
      fieldMetadataUniversalIdentifier:
        QUOTE_VALID_UNTIL_FIELD_UNIVERSAL_IDENTIFIER,
      direction: ViewSortDirection.ASC,
    },
  ],
});
