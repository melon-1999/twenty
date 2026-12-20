import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { BOOKING_PAGE_UNIVERSAL_IDENTIFIER } from '../objects/booking-page.object';
import { OWNER_ON_BOOKING_PAGE_ID, BOOKING_PAGES_ON_WORKSPACE_MEMBER_ID } from './owner-on-booking-page.field';

export default defineField({
  universalIdentifier: BOOKING_PAGES_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'bookingPages',
  label: 'Booking pages',
  icon: 'IconCalendarPlus',
  relationTargetObjectMetadataUniversalIdentifier: BOOKING_PAGE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OWNER_ON_BOOKING_PAGE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
