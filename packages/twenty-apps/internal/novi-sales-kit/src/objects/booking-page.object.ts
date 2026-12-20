import { defineObject, FieldType } from 'twenty-sdk/define';

export const BOOKING_PAGE_UNIVERSAL_IDENTIFIER =
  '7bffa82b-5df0-4981-ac22-0f17a8b65b28';

export const BOOKING_PAGE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'e9c5d64a-8b37-4dee-8ec8-7b1c879257ab';
export const BOOKING_PAGE_SLUG_FIELD_UNIVERSAL_IDENTIFIER =
  '0f1b9f5b-2f03-4bcf-8955-9d0f3e30e7f5';
export const BOOKING_PAGE_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER =
  'fdcba703-b95b-4e78-983e-d61fd1ddedb1';
export const BOOKING_PAGE_INTRO_FIELD_UNIVERSAL_IDENTIFIER =
  'fc50822b-88ec-47c9-bb36-f5446760227d';
export const BOOKING_PAGE_DURATION_MINUTES_FIELD_UNIVERSAL_IDENTIFIER =
  '4c1d958d-ccb8-47de-892e-27795819e1ff';
export const BOOKING_PAGE_DAY_START_HOUR_FIELD_UNIVERSAL_IDENTIFIER =
  '0073cdf3-32eb-4495-af12-a6829ec84388';
export const BOOKING_PAGE_DAY_END_HOUR_FIELD_UNIVERSAL_IDENTIFIER =
  '10a46e88-cd5d-4a72-b302-f38c864c4f34';
export const BOOKING_PAGE_MIN_NOTICE_HOURS_FIELD_UNIVERSAL_IDENTIFIER =
  '45d8b52d-aaad-40c2-b8a6-aa7e87b23665';
export const BOOKING_PAGE_DAYS_AHEAD_FIELD_UNIVERSAL_IDENTIFIER =
  '84fc72e4-6a91-4dc9-9a49-6680a6f67f9c';
export const BOOKING_PAGE_TIME_ZONE_FIELD_UNIVERSAL_IDENTIFIER =
  '9acc1b4f-6231-44e1-9135-2f8e22fe0d56';
export const BOOKING_PAGE_CALENDAR_ACCOUNT_ID_FIELD_UNIVERSAL_IDENTIFIER =
  '4fc46e40-243b-4f5b-95ba-2881cf295282';

export default defineObject({
  universalIdentifier: BOOKING_PAGE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'bookingPage',
  namePlural: 'bookingPages',
  labelSingular: 'Booking page',
  labelPlural: 'Booking pages',
  description: 'A public page where contacts pick a free time with a team member',
  icon: 'IconCalendarPlus',
  labelIdentifierFieldMetadataUniversalIdentifier: BOOKING_PAGE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: BOOKING_PAGE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: BOOKING_PAGE_SLUG_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'slug',
      label: 'Link name',
      icon: 'IconLink',
      description: 'Last part of the public link, for example jane-intro',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_PAGE_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCheck',
      description: 'An inactive page shows no times',
      defaultValue: true,
    },
    {
      universalIdentifier: BOOKING_PAGE_INTRO_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'intro',
      label: 'Intro text',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier: BOOKING_PAGE_DURATION_MINUTES_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'durationMinutes',
      label: 'Duration (minutes)',
      icon: 'IconClock',
      defaultValue: 30,
    },
    {
      universalIdentifier: BOOKING_PAGE_DAY_START_HOUR_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'dayStartHour',
      label: 'First hour',
      icon: 'IconSunrise',
      description: 'Hour of day the first meeting may start, in the page time zone',
      defaultValue: 9,
    },
    {
      universalIdentifier: BOOKING_PAGE_DAY_END_HOUR_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'dayEndHour',
      label: 'Last hour',
      icon: 'IconSunset',
      description: 'Hour of day by which the last meeting must end',
      defaultValue: 17,
    },
    {
      universalIdentifier: BOOKING_PAGE_MIN_NOTICE_HOURS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'minNoticeHours',
      label: 'Minimum notice (hours)',
      icon: 'IconHourglass',
      defaultValue: 12,
    },
    {
      universalIdentifier: BOOKING_PAGE_DAYS_AHEAD_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'daysAhead',
      label: 'Bookable days ahead',
      icon: 'IconCalendarStats',
      defaultValue: 14,
    },
    {
      universalIdentifier: BOOKING_PAGE_TIME_ZONE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'timeZone',
      label: 'Time zone',
      icon: 'IconWorld',
      description: 'IANA name, for example Europe/Berlin',
      defaultValue: "'Europe/Berlin'",
    },
    {
      universalIdentifier: BOOKING_PAGE_CALENDAR_ACCOUNT_ID_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'calendarAccountId',
      label: 'Calendar account ID',
      icon: 'IconCalendarCog',
      description: 'ID of the connected account whose calendar gets the meeting; leave empty to only record the booking',
      isNullable: true,
    },
  ],
});
