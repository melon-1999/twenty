import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { BOOKING_PAGE_UNIVERSAL_IDENTIFIER } from '../objects/booking-page.object';

export const OWNER_ON_BOOKING_PAGE_ID = 'cdff2fa2-1789-4d23-be41-a0891f615c57';
export const BOOKING_PAGES_ON_WORKSPACE_MEMBER_ID = '24c12e99-d991-42f4-ae1b-35d144edbf91';

export default defineField({
  universalIdentifier: OWNER_ON_BOOKING_PAGE_ID,
  objectUniversalIdentifier: BOOKING_PAGE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'owner',
  label: 'Owner',
  icon: 'IconUserCircle',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: BOOKING_PAGES_ON_WORKSPACE_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'ownerId',
  },
});
