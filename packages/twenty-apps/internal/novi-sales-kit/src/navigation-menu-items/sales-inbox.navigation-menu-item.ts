import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SALES_INBOX_PAGE_LAYOUT_ID } from '../page-layouts/sales-inbox.page-layout';

export default defineNavigationMenuItem({
  universalIdentifier: '80e0267a-0f94-4161-a457-74037687002d',
  name: 'Inbox',
  icon: 'IconMail',
  position: 10,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: SALES_INBOX_PAGE_LAYOUT_ID,
});
