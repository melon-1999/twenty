import {
  defineCommandMenuItem,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { ENROLL_IN_SEQUENCE_FRONT_COMPONENT_ID } from '../front-components/enroll-in-sequence.front-component';

export default defineCommandMenuItem({
  universalIdentifier: '45d42fa7-3b6c-4f74-b2ca-954c1dd456b9',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  frontComponentUniversalIdentifier: ENROLL_IN_SEQUENCE_FRONT_COMPONENT_ID,
  label: 'Add to sequence',
  shortLabel: 'Sequence',
  availabilityType: 'RECORD_SELECTION',
});
