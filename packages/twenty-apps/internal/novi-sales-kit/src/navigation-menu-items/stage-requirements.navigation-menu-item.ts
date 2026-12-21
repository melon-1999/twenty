import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER } from '../objects/stage-requirement.object';

export default defineNavigationMenuItem({
  universalIdentifier: 'e7d38b89-d4fb-41b8-b82b-e9adae70f28f',
  position: 14,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER,
});
