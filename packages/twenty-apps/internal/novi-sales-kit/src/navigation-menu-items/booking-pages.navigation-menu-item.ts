import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { BOOKING_PAGE_UNIVERSAL_IDENTIFIER } from '../objects/booking-page.object';

export default defineNavigationMenuItem({
  universalIdentifier: 'e66b1e17-458b-4d8d-bf21-a3b4639de6bc',
  position: 7,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: BOOKING_PAGE_UNIVERSAL_IDENTIFIER,
});
