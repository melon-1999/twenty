import { defineCommandMenuItem, isSelectAll } from 'twenty-sdk/define';
import { CREATE_SERVICE_DEAL_FRONT_COMPONENT_ID } from '../front-components/create-service-deal.front-component';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';

export default defineCommandMenuItem({
  universalIdentifier: '7b928b9f-74f3-42a9-828d-542d12eca97f',
  availabilityObjectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: CREATE_SERVICE_DEAL_FRONT_COMPONENT_ID,
  label: 'Create service deal',
  shortLabel: 'Service deal',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
