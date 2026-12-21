import { defineView, ViewType } from 'twenty-sdk/define';
import {
  BOOKING_PAGE_ON_BOOKING_ID,
} from '../fields/booking-page-on-booking.field';
import {
  OWNER_ON_BOOKING_ID,
} from '../fields/owner-on-booking.field';
import {
  PERSON_ON_BOOKING_ID,
} from '../fields/person-on-booking.field';
import {
  BOOKING_ENDS_AT_FIELD_UNIVERSAL_IDENTIFIER,
  BOOKING_GUEST_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
  BOOKING_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  BOOKING_NOTE_FIELD_UNIVERSAL_IDENTIFIER,
  BOOKING_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  BOOKING_STARTS_AT_FIELD_UNIVERSAL_IDENTIFIER,
  BOOKING_UNIVERSAL_IDENTIFIER,
} from '../objects/booking.object';

export default defineView({
  universalIdentifier: '01a1a7f9-3483-4bda-b411-2c9fd6c332eb',
  name: 'All Bookings',
  objectUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '8b649050-84a0-41e9-ab38-04bdd316add9',
      fieldMetadataUniversalIdentifier: BOOKING_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 240,
    },
    {
      universalIdentifier: 'c12cd60d-86ec-40db-951f-96a88183c0bd',
      fieldMetadataUniversalIdentifier: BOOKING_STARTS_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 170,
    },
    {
      universalIdentifier: 'b9353b65-d799-4477-a4ae-0d92999d2e7b',
      fieldMetadataUniversalIdentifier: BOOKING_ENDS_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 170,
    },
    {
      universalIdentifier: 'fb18efe7-49e7-4686-95ec-56bfbffc1b96',
      fieldMetadataUniversalIdentifier: PERSON_ON_BOOKING_ID,
      position: 3,
      isVisible: true,
      size: 170,
    },
    {
      universalIdentifier: '5a63235d-f89c-4f4b-885b-7a657a792be6',
      fieldMetadataUniversalIdentifier: OWNER_ON_BOOKING_ID,
      position: 4,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'b9229243-c100-44fb-a78d-522fd2112cfa',
      fieldMetadataUniversalIdentifier: BOOKING_PAGE_ON_BOOKING_ID,
      position: 5,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'd921b074-3ef7-4e82-b505-f97baa739ec2',
      fieldMetadataUniversalIdentifier: BOOKING_GUEST_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'c550017c-6fe0-4598-a408-b43108d29a98',
      fieldMetadataUniversalIdentifier: BOOKING_NOTE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 7,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: '642baabd-7701-4fc0-ae8a-57c1c04ce7ce',
      fieldMetadataUniversalIdentifier: BOOKING_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
      size: 120,
    },
  ],
});
