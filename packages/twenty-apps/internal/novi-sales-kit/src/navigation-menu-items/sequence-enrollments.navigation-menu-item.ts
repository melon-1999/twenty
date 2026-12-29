import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';
import { ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID } from './advanced-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: 'f6ac187e-6394-4877-b835-c65785e85558',
  position: 1,
  parentUniversalIdentifier: ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
});
