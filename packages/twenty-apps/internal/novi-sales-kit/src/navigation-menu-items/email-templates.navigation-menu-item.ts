import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER } from '../objects/email-template.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '61f36fbf-3f49-43d0-8ff9-81fc44a00b99',
  position: 7,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER,
});
