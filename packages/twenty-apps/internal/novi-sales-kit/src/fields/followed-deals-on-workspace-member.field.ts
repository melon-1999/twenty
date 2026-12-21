import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER } from '../objects/deal-follower.object';
import {
  FOLLOWED_DEALS_ON_WORKSPACE_MEMBER_ID,
  MEMBER_ON_DEAL_FOLLOWER_ID,
} from './member-on-deal-follower.field';

export default defineField({
  universalIdentifier: FOLLOWED_DEALS_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'followedDeals',
  label: 'Followed deals',
  icon: 'IconEye',
  relationTargetObjectMetadataUniversalIdentifier: DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: MEMBER_ON_DEAL_FOLLOWER_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
