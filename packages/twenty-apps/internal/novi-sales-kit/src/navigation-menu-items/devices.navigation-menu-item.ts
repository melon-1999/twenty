import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';

export default defineNavigationMenuItem({
  universalIdentifier: '50012678-d256-4df9-9f8f-6b4f05c22829',
  position: 3,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: DEVICE_UNIVERSAL_IDENTIFIER,
});
