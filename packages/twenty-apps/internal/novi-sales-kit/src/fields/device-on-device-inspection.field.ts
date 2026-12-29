import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER } from '../objects/device-inspection.object';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';

export const DEVICE_ON_DEVICE_INSPECTION_ID =
  '49da9e3d-af55-4dc1-af12-da72098b0e61';
export const INSPECTIONS_ON_DEVICE_ID = '7a7b7b3d-e4e9-48b1-9649-8b25d7d4038f';

export default defineField({
  universalIdentifier: DEVICE_ON_DEVICE_INSPECTION_ID,
  objectUniversalIdentifier: DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'device',
  label: 'Device',
  icon: 'IconTools',
  relationTargetObjectMetadataUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: INSPECTIONS_ON_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'deviceId',
  },
});
