import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { SALES_AUTOMATION_UNIVERSAL_IDENTIFIER } from '../objects/sales-automation.object';

export default defineNavigationMenuItem({
  universalIdentifier: '85d1d4ec-fbeb-4b9e-b6b1-136e8293294e',
  position: 15,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: SALES_AUTOMATION_UNIVERSAL_IDENTIFIER,
});
