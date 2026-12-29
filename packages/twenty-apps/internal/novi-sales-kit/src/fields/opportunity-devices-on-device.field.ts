import { defineField, FieldType, RelationType } from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import { OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/opportunity-device.object';
import { OPPORTUNITY_ON_OPPORTUNITY_DEVICE_ID } from './opportunity-on-opportunity-device.field';
import {
  DEVICE_ON_OPPORTUNITY_DEVICE_ID,
  OPPORTUNITY_DEVICES_ON_DEVICE_ID,
} from './device-on-opportunity-device.field';

export default defineField({
  universalIdentifier: OPPORTUNITY_DEVICES_ON_DEVICE_ID,
  objectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'opportunityDevices',
  label: 'Deals',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    DEVICE_ON_OPPORTUNITY_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
    junctionTargetFieldUniversalIdentifier:
      OPPORTUNITY_ON_OPPORTUNITY_DEVICE_ID,
  },
});
