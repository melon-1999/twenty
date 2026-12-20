import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SALES_GOAL_UNIVERSAL_IDENTIFIER } from '../objects/sales-goal.object';

export default defineNavigationMenuItem({
  universalIdentifier: 'ef5fd39e-0cde-4772-ae5f-1f0198ce4e86',
  position: 4,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SALES_GOAL_UNIVERSAL_IDENTIFIER,
});
