import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { COMPANY_LOCATION_UNIVERSAL_IDENTIFIER } from '../objects/company-location.object';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';

export const LOCATION_ON_DEVICE_ID = 'aa8f5288-48f0-47ae-89ca-dd4c9c8b5827';
export const DEVICES_ON_COMPANY_LOCATION_ID =
  '9dc8b4a9-c51c-4062-ba84-f2a86f12e6a6';

export default defineField({
  universalIdentifier: LOCATION_ON_DEVICE_ID,
  objectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'companyLocation',
  label: 'Company location',
  icon: 'IconMapPin',
  relationTargetObjectMetadataUniversalIdentifier:
    COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    DEVICES_ON_COMPANY_LOCATION_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'companyLocationId',
  },
});
