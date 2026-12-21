import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { ACTIVITY_RULE_UNIVERSAL_IDENTIFIER } from '../objects/activity-rule.object';

export default defineNavigationMenuItem({
  universalIdentifier: '9695a7fb-06e7-446f-9166-eca7f7b1f5bc',
  position: 17,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: ACTIVITY_RULE_UNIVERSAL_IDENTIFIER,
});
