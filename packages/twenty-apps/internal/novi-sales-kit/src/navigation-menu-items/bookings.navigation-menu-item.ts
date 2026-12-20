import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';

export default defineNavigationMenuItem({
  universalIdentifier: '0930277f-ce59-4e30-ae39-92e52d96759e',
  position: 8,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
});
