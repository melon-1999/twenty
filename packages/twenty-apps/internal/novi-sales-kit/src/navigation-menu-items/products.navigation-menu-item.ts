import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';

export default defineNavigationMenuItem({
  universalIdentifier: '55e75423-d870-4119-a7c7-3fbdd2a0fb2a',
  position: 2,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PRODUCT_UNIVERSAL_IDENTIFIER,
});
