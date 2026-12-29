import { defineObject, FieldType } from 'twenty-sdk/define';

export const OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER =
  '46ce294d-d2c6-4c50-a83c-e886001fb50b';

export const OPPORTUNITY_DEVICE_NAME_FIELD_ID =
  '4fdc1b1e-8411-4ec0-b342-3aed6d8c56a1';

export default defineObject({
  universalIdentifier: OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'opportunityDevice',
  namePlural: 'opportunityDevices',
  labelSingular: 'Deal device',
  labelPlural: 'Deal devices',
  description:
    'Links a deal with one of its devices, so a deal can cover several',
  icon: 'IconTools',
  labelIdentifierFieldMetadataUniversalIdentifier:
    OPPORTUNITY_DEVICE_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: OPPORTUNITY_DEVICE_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
