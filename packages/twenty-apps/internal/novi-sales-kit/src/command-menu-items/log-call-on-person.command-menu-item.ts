import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { LOG_CALL_FRONT_COMPONENT_ID } from '../front-components/log-call.front-component';

export default defineCommandMenuItem({
  universalIdentifier: '56957153-e050-4072-be64-1b744cf0375d',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  frontComponentUniversalIdentifier: LOG_CALL_FRONT_COMPONENT_ID,
  label: 'Log call',
  shortLabel: 'Call',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
