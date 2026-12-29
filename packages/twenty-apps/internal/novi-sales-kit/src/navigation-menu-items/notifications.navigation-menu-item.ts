import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { NOTIFICATIONS_PAGE_LAYOUT_ID } from '../page-layouts/notifications.page-layout';
import { ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID } from './advanced-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '7e6da88f-3362-4012-a57f-1701d31d0f38',
  name: 'Notifications',
  icon: 'IconBell',
  position: 5,
  parentUniversalIdentifier: ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: NOTIFICATIONS_PAGE_LAYOUT_ID,
});
