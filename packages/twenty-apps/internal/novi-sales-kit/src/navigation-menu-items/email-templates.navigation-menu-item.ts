import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER } from '../objects/email-template.object';

export default defineNavigationMenuItem({
  universalIdentifier: '61f36fbf-3f49-43d0-8ff9-81fc44a00b99',
  position: 3,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER,
});
