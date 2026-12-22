import {
  defineView,
  ViewType,
} from 'twenty-sdk/define';
import { COMPANY_ON_DEVICE_ID } from '../fields/company-on-device.field';
import { PRODUCT_ON_DEVICE_ID } from '../fields/product-on-device.field';
import {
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
  universalIdentifier: 'c743f610-5822-4dce-9e17-e43392e8178b',
  name: 'All Devices',
  objectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: 'f14f8e23-3052-4b07-a77a-f3179396a58a',
      fieldMetadataUniversalIdentifier: DEVICE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 240,
    },
    {
      universalIdentifier: '342861dd-9e0c-49ed-aebf-4dea354d332d',
      fieldMetadataUniversalIdentifier: COMPANY_ON_DEVICE_ID,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '4ab6f879-2aac-45be-987c-4f2c0d9a6f13',
      fieldMetadataUniversalIdentifier: DEVICE_SERIAL_NUMBER_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '2cd23328-0bd0-462b-ad68-e84509429861',
      fieldMetadataUniversalIdentifier: DEVICE_NEXT_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: 'e7c50cb7-96cb-42e7-8527-025efb7a072d',
      fieldMetadataUniversalIdentifier: DEVICE_LAST_INSPECTION_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '42d9065f-d22b-4e51-be6d-51724475c2ae',
      fieldMetadataUniversalIdentifier: DEVICE_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: 'd1b255e5-deec-4119-87ea-073cfdf26311',
      fieldMetadataUniversalIdentifier: DEVICE_LOCATION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '147369da-1bdd-4a95-8ee5-3e3bb81cc1aa',
      fieldMetadataUniversalIdentifier: PRODUCT_ON_DEVICE_ID,
      position: 7,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '10e991b6-2c4d-41bb-a6cb-55cbe1092812',
      fieldMetadataUniversalIdentifier: DEVICE_PURCHASE_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
      size: 130,
    },
  ],
});
