import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { NOTIFICATIONS_PAGE_LAYOUT_ID } from '../page-layouts/notifications.page-layout';

export default defineNavigationMenuItem({
  universalIdentifier: '7e6da88f-3362-4012-a57f-1701d31d0f38',
  name: 'Notifications',
  icon: 'IconBell',
  position: 18,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: NOTIFICATIONS_PAGE_LAYOUT_ID,
});
