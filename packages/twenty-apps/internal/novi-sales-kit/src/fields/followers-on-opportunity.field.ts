import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER } from '../objects/deal-follower.object';
import {
  FOLLOWERS_ON_OPPORTUNITY_ID,
  OPPORTUNITY_ON_DEAL_FOLLOWER_ID,
} from './opportunity-on-deal-follower.field';

export default defineField({
  universalIdentifier: FOLLOWERS_ON_OPPORTUNITY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'followers',
  label: 'Followers',
  icon: 'IconEye',
  relationTargetObjectMetadataUniversalIdentifier: DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_ON_DEAL_FOLLOWER_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
