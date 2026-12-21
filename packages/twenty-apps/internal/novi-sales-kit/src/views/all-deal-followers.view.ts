import { defineView, ViewType } from 'twenty-sdk/define';
import { MEMBER_ON_DEAL_FOLLOWER_ID } from '../fields/member-on-deal-follower.field';
import { OPPORTUNITY_ON_DEAL_FOLLOWER_ID } from '../fields/opportunity-on-deal-follower.field';
import {
  DEAL_FOLLOWER_NAME_FIELD_ID,
  DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
} from '../objects/deal-follower.object';

const COLUMNS = [
  ['ec6d2bb0-066a-4352-ad36-96ed69e5ba63', DEAL_FOLLOWER_NAME_FIELD_ID, 200],
  ['5c42887b-bd74-4e52-a2dc-8363442ffb26', OPPORTUNITY_ON_DEAL_FOLLOWER_ID, 240],
  ['58cdfdbd-972a-4a12-ba5a-188bbb99924e', MEMBER_ON_DEAL_FOLLOWER_ID, 200],
] as const;

export default defineView({
  universalIdentifier: 'ae14b441-fb8c-4a5d-83d8-4ef97d77ac54',
  name: 'All Followers',
  objectUniversalIdentifier: DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: COLUMNS.map(([universalIdentifier, fieldMetadataUniversalIdentifier, size], position) => ({
    universalIdentifier,
    fieldMetadataUniversalIdentifier,
    position,
    isVisible: true,
    size,
  })),
});
