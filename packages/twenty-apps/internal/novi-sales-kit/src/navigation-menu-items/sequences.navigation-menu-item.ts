import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';

export default defineNavigationMenuItem({
  universalIdentifier: 'e207ca3b-738a-4aa2-ace3-c2970c11b24e',
  position: 5,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
});
