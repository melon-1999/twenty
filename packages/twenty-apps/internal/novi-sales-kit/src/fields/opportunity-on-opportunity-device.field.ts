import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/opportunity-device.object';

export const OPPORTUNITY_ON_OPPORTUNITY_DEVICE_ID =
  '34d51eef-b96d-4d31-9ef5-4ff9923c3f28';
export const OPPORTUNITY_DEVICES_ON_OPPORTUNITY_ID =
  '9cde5410-dbde-4d6e-acbd-45486a52c4c6';

export default defineField({
  universalIdentifier: OPPORTUNITY_ON_OPPORTUNITY_DEVICE_ID,
  objectUniversalIdentifier: OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Deal',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier:
    OPPORTUNITY_DEVICES_ON_OPPORTUNITY_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'opportunityId',
  },
});
