import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/opportunity-device.object';
import { DEVICE_ON_OPPORTUNITY_DEVICE_ID } from './device-on-opportunity-device.field';
import {
  OPPORTUNITY_ON_OPPORTUNITY_DEVICE_ID,
  OPPORTUNITY_DEVICES_ON_OPPORTUNITY_ID,
} from './opportunity-on-opportunity-device.field';

export default defineField({
  universalIdentifier: OPPORTUNITY_DEVICES_ON_OPPORTUNITY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'opportunityDevices',
  label: 'Devices of the deal',
  icon: 'IconTools',
  relationTargetObjectMetadataUniversalIdentifier:
    OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    OPPORTUNITY_ON_OPPORTUNITY_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
    junctionTargetFieldUniversalIdentifier: DEVICE_ON_OPPORTUNITY_DEVICE_ID,
  },
});
