import { defineView, ViewType } from 'twenty-sdk/define';
import { COMPANY_ON_COMPANY_LOCATION_ID } from '../fields/company-on-company-location.field';
import {
  COMPANY_LOCATION_CITY_FIELD_ID,
  COMPANY_LOCATION_CONTACT_NAME_FIELD_ID,
  COMPANY_LOCATION_COUNTRY_FIELD_ID,
  COMPANY_LOCATION_IS_DEFAULT_FIELD_ID,
  COMPANY_LOCATION_NAME_FIELD_ID,
  COMPANY_LOCATION_PHONE_FIELD_ID,
  COMPANY_LOCATION_POSTAL_CODE_FIELD_ID,
  COMPANY_LOCATION_STREET_FIELD_ID,
  COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
} from '../objects/company-location.object';

const COLUMNS = [
  ['d7dc9154-b02f-47ef-9a9a-9174bb8d94bf', COMPANY_LOCATION_NAME_FIELD_ID, 200],
  ['bb91c7ae-e942-4253-890f-0a2499b3951b', COMPANY_ON_COMPANY_LOCATION_ID, 200],
  [
    '59fea930-67bd-4d28-a847-d2f06881322d',
    COMPANY_LOCATION_STREET_FIELD_ID,
    200,
  ],
  [
    'fe4faf49-0a34-4fe1-8d00-4695cdce44ee',
    COMPANY_LOCATION_POSTAL_CODE_FIELD_ID,
    110,
  ],
  ['0f66c526-0932-45db-b9d2-388d0d55c5a4', COMPANY_LOCATION_CITY_FIELD_ID, 150],
  [
    'cce8fd36-839f-4dd8-8cbb-120e43dd6d29',
    COMPANY_LOCATION_COUNTRY_FIELD_ID,
    130,
  ],
  [
    'c2b4c74c-bde0-4e36-aa71-00b413b72ae8',
    COMPANY_LOCATION_CONTACT_NAME_FIELD_ID,
    160,
  ],
  [
    '32536c12-51e7-4359-8796-5953900ec0f4',
    COMPANY_LOCATION_PHONE_FIELD_ID,
    150,
  ],
  [
    'eaac49a3-9f4f-4a6e-87c9-9281b9947ca7',
    COMPANY_LOCATION_IS_DEFAULT_FIELD_ID,
    130,
  ],
] as const;

export default defineView({
  universalIdentifier: '6286296a-4ccc-4959-a847-a76a9d6ad096',
  name: 'All Company locations',
  objectUniversalIdentifier: COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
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
});
