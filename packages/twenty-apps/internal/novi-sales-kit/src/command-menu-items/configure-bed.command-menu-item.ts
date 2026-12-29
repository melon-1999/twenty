import {
  defineCommandMenuItem,
  isSelectAll,
  numberOfSelectedRecords,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { CONFIGURE_BED_FRONT_COMPONENT_ID } from '../front-components/configure-bed.front-component';

export default defineCommandMenuItem({
  universalIdentifier: '917b92bf-670b-4605-87b7-52be12c595b2',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: CONFIGURE_BED_FRONT_COMPONENT_ID,
  label: 'Configure bed',
  shortLabel: 'Bed',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression:
    !isSelectAll && numberOfSelectedRecords === 1,
});
