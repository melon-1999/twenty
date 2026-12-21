import { defineCommandMenuItem, isSelectAll } from 'twenty-sdk/define';
import { COPY_SEQUENCE_FRONT_COMPONENT_ID } from '../front-components/copy-sequence.front-component';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';

export default defineCommandMenuItem({
  universalIdentifier: 'a0951102-952e-4917-ae1f-a8df94a8136a',
  availabilityObjectUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: COPY_SEQUENCE_FRONT_COMPONENT_ID,
  label: 'Copy sequence',
  shortLabel: 'Copy',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
