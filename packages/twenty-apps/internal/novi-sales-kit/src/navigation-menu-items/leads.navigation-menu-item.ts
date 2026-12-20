import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead.object';

export default defineNavigationMenuItem({
  universalIdentifier: '0c844cff-a238-4fdb-b80e-f2e8eeac2b72',
  position: 0,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
});
