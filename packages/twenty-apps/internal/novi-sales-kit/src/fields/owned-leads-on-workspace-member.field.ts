import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead.object';
import { OWNER_ON_LEAD_ID, OWNED_LEADS_ON_WORKSPACE_MEMBER_ID } from './owner-on-lead.field';

export default defineField({
  universalIdentifier: OWNED_LEADS_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'ownedLeads',
  label: 'Owned leads',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OWNER_ON_LEAD_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
