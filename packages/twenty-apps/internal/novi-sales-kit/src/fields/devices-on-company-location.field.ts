import { defineField, FieldType, RelationType } from 'twenty-sdk/define';
import { COMPANY_LOCATION_UNIVERSAL_IDENTIFIER } from '../objects/company-location.object';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import {
  LOCATION_ON_DEVICE_ID,
  DEVICES_ON_COMPANY_LOCATION_ID,
} from './location-on-device.field';

export default defineField({
  universalIdentifier: DEVICES_ON_COMPANY_LOCATION_ID,
  objectUniversalIdentifier: COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'devices',
  label: 'Devices',
  icon: 'IconTools',
  relationTargetObjectMetadataUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: LOCATION_ON_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
