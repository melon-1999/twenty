import {
  defineCommandMenuItem,
  isSelectAll,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { MARK_OPPORTUNITY_LOST_FRONT_COMPONENT_ID } from '../front-components/mark-opportunity-lost.front-component';

export default defineCommandMenuItem({
  universalIdentifier: 'e2a5c31a-e4f6-481f-b4f2-c65b28d34cb6',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: MARK_OPPORTUNITY_LOST_FRONT_COMPONENT_ID,
  label: 'Mark as lost',
  shortLabel: 'Lost',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
