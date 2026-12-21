import { defineObject, FieldType } from 'twenty-sdk/define';

export const BOOKING_UNIVERSAL_IDENTIFIER =
  '9b5bb305-c62f-4ba4-bad6-19deb3ba71a8';

export const BOOKING_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '3937f131-9d95-4b4d-a228-c98c009aa426';
export const BOOKING_STARTS_AT_FIELD_UNIVERSAL_IDENTIFIER =
  '902c268a-8888-4e44-8762-d7ec348d95d6';
export const BOOKING_ENDS_AT_FIELD_UNIVERSAL_IDENTIFIER =
  '7877e76a-10d0-476d-83f4-11509adf7704';
export const BOOKING_GUEST_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'b550a68d-f20b-43d6-ae48-0008ccacbf68';
export const BOOKING_GUEST_EMAIL_FIELD_UNIVERSAL_IDENTIFIER =
  '4b6f6c4c-e78d-4913-a22a-fb3ff7940be2';
export const BOOKING_NOTE_FIELD_UNIVERSAL_IDENTIFIER =
  '4de0c17f-2733-4f06-9041-228c80ae41d3';
export const BOOKING_TIME_ZONE_FIELD_UNIVERSAL_IDENTIFIER =
  '94f76443-bf0c-4e62-b229-c5f8cda7a488';
export const BOOKING_CALENDAR_ACCOUNT_ID_FIELD_UNIVERSAL_IDENTIFIER =
  '6977528c-6a93-486c-8095-cc79a69c200e';
export const BOOKING_SENDER_KEY_FIELD_UNIVERSAL_IDENTIFIER =
  'da38182c-790e-4154-94bf-6435097475b4';
export const BOOKING_STATUS_FIELD_UNIVERSAL_IDENTIFIER =
  '446b8dbf-b061-4fbc-a4dc-4bd8b1087bf2';
export const BOOKING_CANCEL_URL_FIELD_UNIVERSAL_IDENTIFIER =
  '83135c9f-4687-4e83-83c6-813454fc2ca6';
export const BOOKING_TASK_ID_FIELD_UNIVERSAL_IDENTIFIER =
  '6b8f0ffb-7daf-49a0-9ded-d7c4db6c6963';

export const BOOKING_STATUS = {
  CONFIRMED: 'CONFIRMED',
  CANCELED: 'CANCELED',
} as const;

export default defineObject({
  universalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
  nameSingular: 'booking',
  namePlural: 'bookings',
  labelSingular: 'Booking',
  labelPlural: 'Bookings',
  description: 'A meeting a contact booked through a booking page',
  icon: 'IconCalendarCheck',
  labelIdentifierFieldMetadataUniversalIdentifier: BOOKING_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: BOOKING_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_STARTS_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'startsAt',
      label: 'Starts at',
      icon: 'IconCalendarEvent',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_ENDS_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'endsAt',
      label: 'Ends at',
      icon: 'IconCalendarDue',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_GUEST_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'guestName',
      label: 'Guest name',
      icon: 'IconUser',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_GUEST_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'guestEmail',
      label: 'Guest email',
      icon: 'IconAt',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_NOTE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'note',
      label: 'Note',
      icon: 'IconNote',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_TIME_ZONE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'timeZone',
      label: 'Time zone',
      icon: 'IconWorld',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_CALENDAR_ACCOUNT_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'calendarAccountId',
      label: 'Calendar account ID',
      icon: 'IconCalendarCog',
      description: 'Set automatically; setting it starts the calendar workflow',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_SENDER_KEY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'senderKey',
      label: 'Sender key',
      icon: 'IconFingerprint',
      description:
        'Set automatically; anonymous key of the sender, used to limit bookings',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconProgress',
      description: 'Canceled bookings free their time again',
      defaultValue: `'${BOOKING_STATUS.CONFIRMED}'`,
      options: [
        {
          id: '908bc155-b326-4de2-851e-6fab3d73169f',
          value: BOOKING_STATUS.CONFIRMED,
          label: 'Bestätigt',
          position: 0,
          color: 'green',
        },
        {
          id: 'a3a1362b-032d-42e8-91ff-daccca164047',
          value: BOOKING_STATUS.CANCELED,
          label: 'Abgesagt',
          position: 1,
          color: 'red',
        },
      ],
    },
    {
      universalIdentifier: BOOKING_CANCEL_URL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'cancelUrl',
      label: 'Cancel link',
      icon: 'IconLink',
      description: 'Set automatically; the guest cancels the booking here',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_TASK_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'taskId',
      label: 'Task ID',
      icon: 'IconCheckbox',
      description: 'Set automatically; the task the booking created',
      isNullable: true,
    },
  ],
});
