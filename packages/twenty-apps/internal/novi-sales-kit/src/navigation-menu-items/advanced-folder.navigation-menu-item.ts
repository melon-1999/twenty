import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

export const ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID =
  '89295a38-398e-4257-89e6-0c099cc26449';

export default defineNavigationMenuItem({
  universalIdentifier: ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID,
  name: 'Erweitert',
  icon: 'IconApps',
  position: 7,
  type: NavigationMenuItemType.FOLDER,
});
