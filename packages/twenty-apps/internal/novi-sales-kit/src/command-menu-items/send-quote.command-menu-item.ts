import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
} from 'twenty-sdk/define';
import { SEND_QUOTE_FRONT_COMPONENT_ID } from '../front-components/send-quote.front-component';
import { QUOTE_UNIVERSAL_IDENTIFIER } from '../objects/quote.object';

export default defineCommandMenuItem({
  universalIdentifier: 'd7fa1666-9f26-4b37-8a81-8f9263ef0206',
  availabilityObjectUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: SEND_QUOTE_FRONT_COMPONENT_ID,
  label: 'Send quote',
  shortLabel: 'Send',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
