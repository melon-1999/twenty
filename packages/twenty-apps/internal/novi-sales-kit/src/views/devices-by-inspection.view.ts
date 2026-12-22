import {
  defineView,
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';
import { COMPANY_ON_DEVICE_ID } from '../fields/company-on-device.field';
import { PRODUCT_ON_DEVICE_ID } from '../fields/product-on-device.field';
import {
  DEVICE_STATUS,
  DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_SERIAL_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_NEXT_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_LAST_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_LOCATION_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  DEVICE_UNIVERSAL_IDENTIFIER,
} from '../objects/device.object';

export default defineView({
  universalIdentifier: '7e04d521-b3e6-449e-9760-7cbd519c8f16',
  name: 'By next inspection',
  objectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconCalendarDue',
  position: 1,
  fields: [
    {
      universalIdentifier: '97a477d9-1a8a-4937-a58b-c56a9c15c7eb',
      fieldMetadataUniversalIdentifier: DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 240,
    },
    {
      universalIdentifier: 'b102ec9e-80a1-4ab1-8b5b-1341485ecbd2',
      fieldMetadataUniversalIdentifier: COMPANY_ON_DEVICE_ID,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '48e21545-e118-4e97-82a4-14dbf5aaf10b',
      fieldMetadataUniversalIdentifier: DEVICE_SERIAL_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'ae3fd2ce-bdb9-4f88-9104-13939cffa100',
      fieldMetadataUniversalIdentifier: DEVICE_NEXT_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '334cba08-278c-4ad1-b77c-5b03ed0052b5',
      fieldMetadataUniversalIdentifier: DEVICE_LAST_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '6a153d02-571d-4e96-af0f-a696a9082d35',
      fieldMetadataUniversalIdentifier: DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '9fa01192-390b-4a2b-a208-2af117f1ac2a',
      fieldMetadataUniversalIdentifier: DEVICE_LOCATION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '521e7b0f-37d5-44cd-9216-697188c67906',
      fieldMetadataUniversalIdentifier: PRODUCT_ON_DEVICE_ID,
      position: 7,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '1df5a1c8-9eb1-4e3c-b52e-f72e8c97c590',
      fieldMetadataUniversalIdentifier: DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
      size: 130,
    },
  ],
  filters: [
    {
      universalIdentifier: 'afa265a7-9964-4894-97fa-fdaa9ffb9fef',
      fieldMetadataUniversalIdentifier: DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      operand: ViewFilterOperand.IS,
      value: [DEVICE_STATUS.IN_USE],
    },
    {
      universalIdentifier: '5e86356d-01e8-4829-9c96-4c6d49c62fe8',
      fieldMetadataUniversalIdentifier: DEVICE_NEXT_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      operand: ViewFilterOperand.IS_NOT_EMPTY,
      value: '',
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ecc7b610-59cc-4ca0-b716-ebf9022dc3c7',
      fieldMetadataUniversalIdentifier: DEVICE_NEXT_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      direction: ViewSortDirection.ASC,
    },
  ],
});
