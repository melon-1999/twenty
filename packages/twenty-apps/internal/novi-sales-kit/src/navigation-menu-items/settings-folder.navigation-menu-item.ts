import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

export const SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID =
  '2041e5b1-6227-495b-8ada-59dec7d35892';

export default defineNavigationMenuItem({
  universalIdentifier: SETTINGS_FOLDER_NAVIGATION_MENU_ITEM_ID,
  name: 'Einrichtung',
  icon: 'IconSettings',
  position: 8,
  type: NavigationMenuItemType.FOLDER,
});
