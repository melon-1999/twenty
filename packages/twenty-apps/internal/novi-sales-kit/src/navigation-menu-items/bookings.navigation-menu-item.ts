import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';
import { ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID } from './advanced-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: '0930277f-ce59-4e30-ae39-92e52d96759e',
  position: 2,
  parentUniversalIdentifier: ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
});
