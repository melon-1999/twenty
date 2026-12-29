import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { MY_DAY_PAGE_LAYOUT_ID } from '../page-layouts/my-day.page-layout';

export default defineNavigationMenuItem({
  universalIdentifier: 'a3764927-760c-417e-af03-8234960674c7',
  name: 'Heute',
  icon: 'IconSun',
  position: 0,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: MY_DAY_PAGE_LAYOUT_ID,
});
