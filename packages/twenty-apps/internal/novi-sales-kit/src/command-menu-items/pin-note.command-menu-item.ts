import {
  defineCommandMenuItem,
  isSelectAll,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { PIN_NOTE_FRONT_COMPONENT_ID } from '../front-components/pin-note.front-component';

export default defineCommandMenuItem({
  universalIdentifier: 'cea441d0-cf63-4f25-aeca-25410d918989',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note.universalIdentifier,
  frontComponentUniversalIdentifier: PIN_NOTE_FRONT_COMPONENT_ID,
  label: 'Pin or unpin',
  shortLabel: 'Pin',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  conditionalAvailabilityExpression: !isSelectAll,
});
