import {
  defineView,
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';
import { COMPANY_ON_DEVICE_ID } from '../fields/company-on-device.field';
import { LOCATION_ON_DEVICE_ID } from '../fields/location-on-device.field';
import { PERSON_ON_DEVICE_ID } from '../fields/person-on-device.field';
import { PRODUCT_ON_DEVICE_ID } from '../fields/product-on-device.field';
import {
  DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_SERIAL_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_STATUS,
  DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_UNIVERSAL_IDENTIFIER,
} from '../objects/device.object';

const COLUMNS = [
  [
    '10758149-7695-421e-b9d7-4c725da57622',
    DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
    240,
  ],
  [
    'db666fb4-8510-47c8-8ba2-24c655f5a4af',
    DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
    140,
  ],
  ['3a514a43-2a9a-482e-b5f1-94dfff4080cb', COMPANY_ON_DEVICE_ID, 200],
  ['644d7bc0-7a8c-455e-9316-15e060269d67', PERSON_ON_DEVICE_ID, 180],
  ['740ba48c-39cc-4472-bf38-fcce1fb245d8', PRODUCT_ON_DEVICE_ID, 180],
  ['19a5accf-4176-4193-a129-5f57619bb851', LOCATION_ON_DEVICE_ID, 180],
  [
    '9bdc3d53-4ff3-4cbf-a8f2-2cab49499bb3',
    DEVICE_SERIAL_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
    140,
  ],
] as const;

export default defineView({
  universalIdentifier: 'ba5169d5-cd16-477d-b9bc-4dc0acd8570d',
  name: 'By age (repurchase)',
  objectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconHistory',
  position: 2,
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
      universalIdentifier: 'd33ddfb1-d6b4-4af7-bc84-4fb161756626',
      fieldMetadataUniversalIdentifier:
        DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      operand: ViewFilterOperand.IS,
      value: [DEVICE_STATUS.IN_USE],
    },
    {
      universalIdentifier: '10607a42-ab91-4ca7-b512-a5b95030da04',
      fieldMetadataUniversalIdentifier:
        DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      operand: ViewFilterOperand.IS_NOT_EMPTY,
      value: '',
    },
  ],
  sorts: [
    {
      universalIdentifier: '29cbf946-32cb-42b6-afc0-7ef423a41931',
      fieldMetadataUniversalIdentifier:
        DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      direction: ViewSortDirection.ASC,
    },
  ],
});
