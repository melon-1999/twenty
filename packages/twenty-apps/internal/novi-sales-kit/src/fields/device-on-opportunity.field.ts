import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';

export const DEVICE_ON_OPPORTUNITY_ID = '8168b600-3c3b-40bd-b39a-1a255bb33494';
export const OPPORTUNITIES_ON_DEVICE_ID = '7bb57241-b5bc-4188-8838-2a8e88f8081d';

export default defineField({
  universalIdentifier: DEVICE_ON_OPPORTUNITY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'device',
  label: 'Device',
  icon: 'IconTools',
  relationTargetObjectMetadataUniversalIdentifier:
    DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITIES_ON_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'deviceId',
  },
});
