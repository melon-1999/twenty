import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SALES_DASHBOARD_PAGE_LAYOUT_ID } from '../page-layouts/sales-dashboard.page-layout';

export default defineNavigationMenuItem({
  universalIdentifier: 'ec6f75dd-89b7-486c-b554-6620252fb8bf',
  name: 'Sales',
  icon: 'IconChartBar',
  position: 1,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: SALES_DASHBOARD_PAGE_LAYOUT_ID,
});
