import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { CONTACT_TIMELINE_PAGE_LAYOUT_ID } from '../page-layouts/contact-timeline.page-layout';
import { ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID } from './advanced-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '17b2d9c0-fe9d-4762-bff6-64c754304611',
  name: 'Contact timeline',
  icon: 'IconTimelineEvent',
  position: 4,
  parentUniversalIdentifier: ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: CONTACT_TIMELINE_PAGE_LAYOUT_ID,
});
