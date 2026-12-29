import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { ROTATION_MEMBER_UNIVERSAL_IDENTIFIER } from '../objects/rotation-member.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '49bc16ff-8d1d-447e-ba00-862da0b7354e',
  position: 5,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: ROTATION_MEMBER_UNIVERSAL_IDENTIFIER,
});
