import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { CONFIRM_DELIVERY_FRONT_COMPONENT_ID } from '../front-components/confirm-delivery.front-component';

export default defineCommandMenuItem({
  universalIdentifier: 'dca2b655-1128-4cb4-9a5f-4b4c9fd408ae',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: CONFIRM_DELIVERY_FRONT_COMPONENT_ID,
  label: 'Confirm delivery',
  shortLabel: 'Delivery',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
