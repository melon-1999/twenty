import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { CREATE_QUOTE_FRONT_COMPONENT_ID } from '../front-components/create-quote.front-component';

export default defineCommandMenuItem({
  universalIdentifier: 'bcb77b6b-4ed7-44bb-8130-608477096972',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: CREATE_QUOTE_FRONT_COMPONENT_ID,
  label: 'Create quote',
  shortLabel: 'Quote',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
