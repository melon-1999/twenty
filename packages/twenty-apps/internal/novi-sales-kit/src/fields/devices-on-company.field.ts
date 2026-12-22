import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import {
  COMPANY_ON_DEVICE_ID,
  DEVICES_ON_COMPANY_ID,
} from './company-on-device.field';

export default defineField({
  universalIdentifier: DEVICES_ON_COMPANY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'devices',
  label: 'Devices',
  icon: 'IconTools',
  relationTargetObjectMetadataUniversalIdentifier:
    DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: COMPANY_ON_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
