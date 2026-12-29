import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SALES_AUTOMATION_UNIVERSAL_IDENTIFIER } from '../objects/sales-automation.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '85d1d4ec-fbeb-4b9e-b6b1-136e8293294e',
  position: 3,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SALES_AUTOMATION_UNIVERSAL_IDENTIFIER,
});
