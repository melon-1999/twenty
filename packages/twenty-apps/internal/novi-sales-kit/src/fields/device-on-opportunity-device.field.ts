import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import { OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/opportunity-device.object';

export const DEVICE_ON_OPPORTUNITY_DEVICE_ID =
  'bbcb6ea3-75e0-49ca-bdcc-88f87299fae6';
export const OPPORTUNITY_DEVICES_ON_DEVICE_ID =
  'da43b5dc-4557-4837-85b6-791a7dcdf73f';

export default defineField({
  universalIdentifier: DEVICE_ON_OPPORTUNITY_DEVICE_ID,
  objectUniversalIdentifier: OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'device',
  label: 'Device',
  icon: 'IconTools',
  relationTargetObjectMetadataUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    OPPORTUNITY_DEVICES_ON_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'deviceId',
  },
});
