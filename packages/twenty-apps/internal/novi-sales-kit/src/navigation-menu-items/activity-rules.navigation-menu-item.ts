import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { ACTIVITY_RULE_UNIVERSAL_IDENTIFIER } from '../objects/activity-rule.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '9695a7fb-06e7-446f-9166-eca7f7b1f5bc',
  position: 2,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: ACTIVITY_RULE_UNIVERSAL_IDENTIFIER,
});
