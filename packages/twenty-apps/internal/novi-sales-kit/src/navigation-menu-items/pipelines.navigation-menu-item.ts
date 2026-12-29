import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { PIPELINE_UNIVERSAL_IDENTIFIER } from '../objects/pipeline.object';
import { SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID } from './settings-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: 'eb2135c2-6768-4a20-b13f-1d167de9d4b7',
  position: 0,
  parentUniversalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PIPELINE_UNIVERSAL_IDENTIFIER,
});
