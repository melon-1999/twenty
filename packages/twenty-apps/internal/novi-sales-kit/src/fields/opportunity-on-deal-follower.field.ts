import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER } from '../objects/deal-follower.object';

export const OPPORTUNITY_ON_DEAL_FOLLOWER_ID = 'de5a6cbc-eb2a-4c16-9f75-de4ecd78d680';
export const FOLLOWERS_ON_OPPORTUNITY_ID = '100eeacb-701d-43b4-a07c-b85bf5dc5ac1';

export default defineField({
  universalIdentifier: OPPORTUNITY_ON_DEAL_FOLLOWER_ID,
  objectUniversalIdentifier: DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'opportunity',
  label: 'Deal',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: FOLLOWERS_ON_OPPORTUNITY_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'opportunityId',
  },
});
