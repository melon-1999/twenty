import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';
import { PIPELINE_UNIVERSAL_IDENTIFIER } from '../objects/pipeline.object';

export default defineNavigationMenuItem({
  universalIdentifier: 'eb2135c2-6768-4a20-b13f-1d167de9d4b7',
  position: 9,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: PIPELINE_UNIVERSAL_IDENTIFIER,
});
