import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { LOG_CALL_FRONT_COMPONENT_ID } from '../front-components/log-call.front-component';

export default defineCommandMenuItem({
  universalIdentifier: '88003959-26ae-40a1-96db-a57ff3620193',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: LOG_CALL_FRONT_COMPONENT_ID,
  label: 'Log call',
  shortLabel: 'Call',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
