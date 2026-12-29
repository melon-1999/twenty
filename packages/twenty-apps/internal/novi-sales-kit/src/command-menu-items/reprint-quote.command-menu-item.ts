import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
} from 'twenty-sdk/define';
import { REPRINT_QUOTE_FRONT_COMPONENT_ID } from '../front-components/reprint-quote.front-component';
import { QUOTE_UNIVERSAL_IDENTIFIER } from '../objects/quote.object';

export default defineCommandMenuItem({
  universalIdentifier: '9cef4a5d-124a-4249-b3f3-e8d2fcb91f15',
  availabilityObjectUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: REPRINT_QUOTE_FRONT_COMPONENT_ID,
  label: 'Create PDF again',
  shortLabel: 'PDF',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
