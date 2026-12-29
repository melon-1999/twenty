import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';
import { ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID } from './advanced-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: 'e207ca3b-738a-4aa2-ace3-c2970c11b24e',
  position: 0,
  parentUniversalIdentifier: ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
});
