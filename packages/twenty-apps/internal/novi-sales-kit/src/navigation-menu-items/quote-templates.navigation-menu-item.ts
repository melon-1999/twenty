import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER } from '../objects/quote-template.object';

export default defineNavigationMenuItem({
  universalIdentifier: '998c85e8-14de-4438-bd4c-69f2ee4178ae',
  position: 3,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER,
});
