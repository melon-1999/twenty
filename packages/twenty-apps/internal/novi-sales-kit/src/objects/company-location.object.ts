import { defineObject, FieldType } from 'twenty-sdk/define';

export const COMPANY_LOCATION_UNIVERSAL_IDENTIFIER =
  'b971d88b-fee7-4c83-9c7e-ca75b299e0a9';

export const COMPANY_LOCATION_NAME_FIELD_ID =
  'eb39e57c-1cd8-4c65-9239-f9bc5c006bef';
export const COMPANY_LOCATION_STREET_FIELD_ID =
  '4145467a-886c-43f3-80f8-907db63c4069';
export const COMPANY_LOCATION_POSTAL_CODE_FIELD_ID =
  '0213cff4-6767-40f4-85ef-99d3e5dba6c4';
export const COMPANY_LOCATION_CITY_FIELD_ID =
  '8a4f68c2-0016-4721-9dda-7de37ecc11cc';
export const COMPANY_LOCATION_COUNTRY_FIELD_ID =
  '66db5f84-02f1-420d-9477-ab1a12d5e78e';
export const COMPANY_LOCATION_CONTACT_NAME_FIELD_ID =
  '1b0c0169-b36e-4250-b682-3bb916cb3c70';
export const COMPANY_LOCATION_PHONE_FIELD_ID =
  '18751881-0e18-4d3f-a5a7-24868171a8f6';
export const COMPANY_LOCATION_IS_DEFAULT_FIELD_ID =
  '34db8d96-898c-4218-a9aa-85a67a60a16d';

export default defineObject({
  universalIdentifier: COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  nameSingular: 'companyLocation',
  namePlural: 'companyLocations',
  labelSingular: 'Company location',
  labelPlural: 'Company locations',
  description: 'A practice or branch of a company with its own address',
  icon: 'IconMapPin',
  labelIdentifierFieldMetadataUniversalIdentifier:
    COMPANY_LOCATION_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: COMPANY_LOCATION_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: COMPANY_LOCATION_STREET_FIELD_ID,
      type: FieldType.TEXT,
      name: 'street',
      label: 'Street',
      icon: 'IconMap',
      isNullable: true,
    },
    {
      universalIdentifier: COMPANY_LOCATION_POSTAL_CODE_FIELD_ID,
      type: FieldType.TEXT,
      name: 'postalCode',
      label: 'Postal code',
      icon: 'IconMap',
      isNullable: true,
    },
    {
      universalIdentifier: COMPANY_LOCATION_CITY_FIELD_ID,
      type: FieldType.TEXT,
      name: 'city',
      label: 'City',
      icon: 'IconMap',
      isNullable: true,
    },
    {
      universalIdentifier: COMPANY_LOCATION_COUNTRY_FIELD_ID,
      type: FieldType.TEXT,
      name: 'country',
      label: 'Country',
      icon: 'IconWorld',
      isNullable: true,
    },
    {
      universalIdentifier: COMPANY_LOCATION_CONTACT_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'contactName',
      label: 'Contact person',
      icon: 'IconUser',
      isNullable: true,
    },
    {
      universalIdentifier: COMPANY_LOCATION_PHONE_FIELD_ID,
      type: FieldType.PHONES,
      name: 'phone',
      label: 'Phone',
      icon: 'IconPhone',
      isNullable: true,
    },
    {
      universalIdentifier: COMPANY_LOCATION_IS_DEFAULT_FIELD_ID,
      type: FieldType.BOOLEAN,
      name: 'isDefault',
      label: 'Default location',
      description: 'Used for deliveries when the deal names no location',
      icon: 'IconCheck',
      defaultValue: false,
    },
  ],
});
