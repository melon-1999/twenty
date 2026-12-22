import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { QUOTE_UNIVERSAL_IDENTIFIER } from '../objects/quote.object';

export default defineNavigationMenuItem({
  universalIdentifier: '4fa6c4d4-99b1-41eb-b39b-62cee8e35fab',
  position: 3,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
});
