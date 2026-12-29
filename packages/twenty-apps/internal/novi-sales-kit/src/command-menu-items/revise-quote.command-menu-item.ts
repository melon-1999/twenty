import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
} from 'twenty-sdk/define';
import { REVISE_QUOTE_FRONT_COMPONENT_ID } from '../front-components/revise-quote.front-component';
import { QUOTE_UNIVERSAL_IDENTIFIER } from '../objects/quote.object';

export default defineCommandMenuItem({
  universalIdentifier: '0680f367-0a5a-4cce-ab5c-826fd127c898',
  availabilityObjectUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: REVISE_QUOTE_FRONT_COMPONENT_ID,
  label: 'New version',
  shortLabel: 'Version',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
