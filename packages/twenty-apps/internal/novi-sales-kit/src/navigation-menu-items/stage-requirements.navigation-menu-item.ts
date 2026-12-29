import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER } from '../objects/stage-requirement.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: 'e7d38b89-d4fb-41b8-b82b-e9adae70f28f',
  position: 1,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER,
});
