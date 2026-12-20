import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';
import { BOOKING_PAGE_UNIVERSAL_IDENTIFIER } from '../objects/booking-page.object';

export const BOOKING_PAGE_ON_BOOKING_ID = '3bad2241-61f1-46fc-825e-8cb5ed313d07';
export const BOOKINGS_ON_BOOKING_PAGE_ID = 'b9de46bf-a3ce-4647-a798-7f6a4ca8eefe';

export default defineField({
  universalIdentifier: BOOKING_PAGE_ON_BOOKING_ID,
  objectUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'bookingPage',
  label: 'Booking page',
  icon: 'IconCalendarPlus',
  relationTargetObjectMetadataUniversalIdentifier: BOOKING_PAGE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: BOOKINGS_ON_BOOKING_PAGE_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'bookingPageId',
  },
});
