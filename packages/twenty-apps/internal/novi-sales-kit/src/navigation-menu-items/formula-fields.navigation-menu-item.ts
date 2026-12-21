import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { FORMULA_FIELD_UNIVERSAL_IDENTIFIER } from '../objects/formula-field.object';

export default defineNavigationMenuItem({
  universalIdentifier: '3523c2db-9abb-4201-bfb4-0b395f2f846c',
  position: 16,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: FORMULA_FIELD_UNIVERSAL_IDENTIFIER,
});
