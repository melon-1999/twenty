import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';

export const OWNER_ON_BOOKING_ID = '8a90e416-47ca-4973-ad67-b2c8e8338482';
export const BOOKINGS_ON_WORKSPACE_MEMBER_ID = '2e40cbdd-96c6-47d3-8ebc-45a32160affc';

export default defineField({
  universalIdentifier: OWNER_ON_BOOKING_ID,
  objectUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'owner',
  label: 'Owner',
  icon: 'IconUserCircle',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: BOOKINGS_ON_WORKSPACE_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'ownerId',
  },
});
