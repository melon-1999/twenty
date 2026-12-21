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
export const BOOKING_PAGE_BUFFER_MINUTES_FIELD_UNIVERSAL_IDENTIFIER =
  '3d033421-d8fb-47ac-884e-5cdbc72c6fe0';
export const BOOKING_PAGE_HOLIDAY_REGION_FIELD_UNIVERSAL_IDENTIFIER =
  'e691483e-8dde-4e38-9622-17f1680fe9b9';
export const BOOKING_PAGE_BLOCKED_DATES_FIELD_UNIVERSAL_IDENTIFIER =
  '5c96b5b3-b82e-444f-a7cb-a7376eef1987';

export const DEFAULT_HOLIDAY_REGION = 'DE';

const HOLIDAY_REGIONS = [
  ['DE', 'Nur bundesweite Feiertage'],
  ['BW', 'Baden-Württemberg'],
  ['BY', 'Bayern'],
  ['BE', 'Berlin'],
  ['BB', 'Brandenburg'],
  ['HB', 'Bremen'],
  ['HH', 'Hamburg'],
  ['HE', 'Hessen'],
  ['MV', 'Mecklenburg-Vorpommern'],
  ['NI', 'Niedersachsen'],
  ['NW', 'Nordrhein-Westfalen'],
  ['RP', 'Rheinland-Pfalz'],
  ['SL', 'Saarland'],
  ['SN', 'Sachsen'],
  ['ST', 'Sachsen-Anhalt'],
  ['SH', 'Schleswig-Holstein'],
  ['TH', 'Thüringen'],
] as const;

const HOLIDAY_REGION_OPTION_IDS = [
  '640a9a39-0fb7-4d06-8a38-745d4954119f',
  'e28920dd-a033-4344-8b41-c181bf8e5bef',
  'c81b1874-bc0a-4b69-89ff-80142fb7f3cd',
  '85a41ee6-072d-4b37-8454-4235e0387968',
  'ff542614-0d05-4d70-bbd3-b227f609f4f4',
  '44546eed-69dd-4f6a-9fdd-ddaf5208ed4b',
  '8b9bfe62-2a10-42ee-89c3-a640cc93ec34',
  '2c25f2cb-55c2-4f33-9640-75a90c61ea93',
  '4b7b2797-37c3-45e3-b336-f1f5c30262d3',
  '42a40bc2-5b71-4fe7-82a6-9f3a6e25371f',
  'b757f6f2-8479-4bbf-9219-b6536c0d7d11',
  '3f360d97-4e88-47de-8b00-c0b306d30c11',
  '94a2e6f5-45a5-4d1b-aad4-84f45946bc7b',
  '07ff3b1d-6822-431e-946f-959ca072365a',
  '026104c7-f884-4895-89f3-fe1d52b966a4',
  'b822f9fc-0b00-4b5b-9cd2-bd792cc01e2d',
  '57452813-f5af-49a8-821e-c579221eea60',
];

export const HOLIDAY_REGION_OPTIONS = HOLIDAY_REGIONS.map(
  ([value, label], position) => ({
    id: HOLIDAY_REGION_OPTION_IDS[position],
    value,
    label,
    position,
    color: 'gray' as const,
  }),
);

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
    {
      universalIdentifier: BOOKING_PAGE_BUFFER_MINUTES_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'bufferMinutes',
      label: 'Buffer (minutes)',
      icon: 'IconArrowsHorizontal',
      description: 'Free time kept before and after every meeting and calendar event',
      defaultValue: 0,
    },
    {
      universalIdentifier: BOOKING_PAGE_HOLIDAY_REGION_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'holidayRegion',
      label: 'Public holidays',
      icon: 'IconBeach',
      description: 'No times are offered on the public holidays of this state',
      defaultValue: `'${DEFAULT_HOLIDAY_REGION}'`,
      options: HOLIDAY_REGION_OPTIONS,
    },
    {
      universalIdentifier: BOOKING_PAGE_BLOCKED_DATES_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'blockedDates',
      label: 'Blocked days',
      icon: 'IconCalendarOff',
      description:
        'Further days without times, for example holidays: 2026-12-24, 2026-12-28 to 2027-01-01',
      isNullable: true,
    },
  ],
});
