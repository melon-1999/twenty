import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';
import { BOOKING_PAGE_UNIVERSAL_IDENTIFIER } from '../objects/booking-page.object';
import { BOOKING_PAGE_ON_BOOKING_ID, BOOKINGS_ON_BOOKING_PAGE_ID } from './booking-page-on-booking.field';

export default defineField({
  universalIdentifier: BOOKINGS_ON_BOOKING_PAGE_ID,
  objectUniversalIdentifier: BOOKING_PAGE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'bookings',
  label: 'Bookings',
  icon: 'IconCalendarCheck',
  relationTargetObjectMetadataUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: BOOKING_PAGE_ON_BOOKING_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
