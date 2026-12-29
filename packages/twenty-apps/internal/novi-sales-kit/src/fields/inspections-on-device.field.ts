import { defineField, FieldType, RelationType } from 'twenty-sdk/define';
import { DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER } from '../objects/device-inspection.object';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import {
  DEVICE_ON_DEVICE_INSPECTION_ID,
  INSPECTIONS_ON_DEVICE_ID,
} from './device-on-device-inspection.field';

export default defineField({
  universalIdentifier: INSPECTIONS_ON_DEVICE_ID,
  objectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'inspections',
  label: 'Inspections',
  icon: 'IconClipboardCheck',
  relationTargetObjectMetadataUniversalIdentifier:
    DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    DEVICE_ON_DEVICE_INSPECTION_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
