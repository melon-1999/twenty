import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const SALUTATION_ON_PERSON_FIELD_ID =
  '596e9c01-9d2b-4104-bbf1-4c42251eae3a';

export const PERSON_SALUTATION = {
  MR: 'MR',
  MRS: 'MRS',
  DIVERSE: 'DIVERSE',
} as const;

export default defineField({
  universalIdentifier: SALUTATION_ON_PERSON_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.SELECT,
  name: 'salutation',
  label: 'Salutation',
  description: 'Form of address in quotes and letters',
  icon: 'IconUser',
  isNullable: true,
  options: [
    {
      id: 'f0f2f8b5-fe40-4c78-a612-d2292fbc496b',
      value: PERSON_SALUTATION.MR,
      label: 'Herr',
      position: 0,
      color: 'blue',
    },
    {
      id: 'a0e2b8fb-dafb-47e7-b39c-ef3dfb21762e',
      value: PERSON_SALUTATION.MRS,
      label: 'Frau',
      position: 1,
      color: 'purple',
    },
    {
      id: 'd0236617-c5d6-4448-8f5f-f573fc5082cc',
      value: PERSON_SALUTATION.DIVERSE,
      label: 'Divers',
      position: 2,
      color: 'gray',
    },
  ],
});
