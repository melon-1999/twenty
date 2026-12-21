import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { ROTATION_MEMBER_UNIVERSAL_IDENTIFIER } from '../objects/rotation-member.object';

export default defineNavigationMenuItem({
  universalIdentifier: '49bc16ff-8d1d-447e-ba00-862da0b7354e',
  position: 13,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: ROTATION_MEMBER_UNIVERSAL_IDENTIFIER,
});
