import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER } from '../objects/quote-template.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '998c85e8-14de-4438-bd4c-69f2ee4178ae',
  position: 6,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER,
});
