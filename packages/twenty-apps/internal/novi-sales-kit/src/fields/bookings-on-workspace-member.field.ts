import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';
import { OWNER_ON_BOOKING_ID, BOOKINGS_ON_WORKSPACE_MEMBER_ID } from './owner-on-booking.field';

export default defineField({
  universalIdentifier: BOOKINGS_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'bookings',
  label: 'Bookings',
  icon: 'IconCalendarCheck',
  relationTargetObjectMetadataUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OWNER_ON_BOOKING_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
