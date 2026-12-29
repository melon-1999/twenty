import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { WEB_FORM_UNIVERSAL_IDENTIFIER } from '../objects/web-form.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: 'c509e59e-db5a-4b44-a37f-367695b0f51f',
  position: 8,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: WEB_FORM_UNIVERSAL_IDENTIFIER,
});
