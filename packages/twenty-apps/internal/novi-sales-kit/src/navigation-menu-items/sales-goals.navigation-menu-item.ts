import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SALES_GOAL_UNIVERSAL_IDENTIFIER } from '../objects/sales-goal.object';
import { ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID } from './advanced-folder.navigation-menu-item';

export default defineNavigationMenuItem({
  universalIdentifier: 'ef5fd39e-0cde-4772-ae5f-1f0198ce4e86',
  position: 3,
  parentUniversalIdentifier: ADVANCED_FOLDER_NAVIGATION_MENU_ITEM_ID,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SALES_GOAL_UNIVERSAL_IDENTIFIER,
});
