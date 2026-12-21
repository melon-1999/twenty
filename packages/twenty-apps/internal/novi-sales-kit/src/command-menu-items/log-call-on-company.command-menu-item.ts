import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { LOG_CALL_FRONT_COMPONENT_ID } from '../front-components/log-call.front-component';

export default defineCommandMenuItem({
  universalIdentifier: 'a554ef58-9aaf-4eda-9fec-00a9deda3e8d',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  frontComponentUniversalIdentifier: LOG_CALL_FRONT_COMPONENT_ID,
  label: 'Log call',
  shortLabel: 'Call',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
