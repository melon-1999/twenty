import {
  defineCommandMenuItem,
  isSelectAll,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { FOLLOW_DEAL_FRONT_COMPONENT_ID } from '../front-components/follow-deal.front-component';

export default defineCommandMenuItem({
  universalIdentifier: '9ff88572-1800-4e56-a4e1-e6c5d3fcede7',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: FOLLOW_DEAL_FRONT_COMPONENT_ID,
  label: 'Follow or unfollow',
  shortLabel: 'Follow',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
