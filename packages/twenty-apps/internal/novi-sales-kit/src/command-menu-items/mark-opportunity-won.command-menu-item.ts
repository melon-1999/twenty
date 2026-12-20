import {
  defineCommandMenuItem,
  isSelectAll,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { MARK_OPPORTUNITY_WON_FRONT_COMPONENT_ID } from '../front-components/mark-opportunity-won.front-component';

export default defineCommandMenuItem({
  universalIdentifier: 'ea1ff379-6b2f-452a-9955-9b81c81bb3fa',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: MARK_OPPORTUNITY_WON_FRONT_COMPONENT_ID,
  label: 'Mark as won',
  shortLabel: 'Won',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
