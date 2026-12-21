import { defineObject, FieldType } from 'twenty-sdk/define';
import { buildScoreRatingOptions } from '../utils/scoring';

export const LEAD_UNIVERSAL_IDENTIFIER = 'd5f29d12-08a1-4dc5-8825-11de28e77345';

export const LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '6b2d71c8-d727-4f77-b44e-3667481860c0';
export const LEAD_FIRST_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '3173eb4b-2743-4a87-bbd6-7d04dbeacea0';
export const LEAD_LAST_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'f7a8af1c-95d1-4de7-bb78-5a27a88a026c';
export const LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'a57e56cb-c3be-4898-8470-4b5108574640';
export const LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER =
  '82ab4caa-bf45-4059-be46-8e6e8016c1f5';
export const LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER =
  '6da947cb-d558-4ff9-833e-d361608acd6e';
export const LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER =
  '1e0db3db-22c8-4fbb-b288-d3014d0e5994';
export const LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER =
  '63e7d38a-7f24-44bd-93f1-5785868dfb30';
export const LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER =
  'cfeb72d6-6640-4d50-a395-a400f8edb1b3';
export const LEAD_CONSENT_AT_FIELD_UNIVERSAL_IDENTIFIER =
  'dc9a58da-0760-4983-9b77-335794c33d43';
export const LEAD_SENDER_KEY_FIELD_UNIVERSAL_IDENTIFIER =
  '2c1f919e-ff9c-409a-b8b4-41ee5b53c270';
export const LEAD_SCORE_FIELD_UNIVERSAL_IDENTIFIER =
  'bf372625-c0af-4e03-a10c-fc9bc208cbf0';
export const LEAD_SCORE_RATING_FIELD_UNIVERSAL_IDENTIFIER =
  '558f81c0-5463-4f14-8896-7fd173f722ea';
export const LEAD_LAST_ACTIVITY_AT_FIELD_UNIVERSAL_IDENTIFIER =
  '9e34f9f1-96b6-40df-8344-c2a7e61fddce';
export const LEAD_STALE_SINCE_FIELD_UNIVERSAL_IDENTIFIER =
  '67310806-be98-4dfc-8020-e051ba0d297f';
export const LEAD_DISQUALIFICATION_REASON_FIELD_UNIVERSAL_IDENTIFIER =
  'a70fc40a-32d1-498a-bbb8-62b982fd2ba5';

export const LEAD_DISQUALIFICATION_REASON_OPTIONS = [
  {
    id: 'b5a58e3a-9c56-47f1-bdf1-4e5b7d45bbbb',
    value: 'NO_NEED',
    label: 'Kein Bedarf',
    position: 0,
    color: 'gray',
  },
  {
    id: '8d4b754a-d6e4-4c27-9504-73e685937ab0',
    value: 'NO_BUDGET',
    label: 'Kein Budget',
    position: 1,
    color: 'orange',
  },
  {
    id: '697338cc-0524-421d-9f54-4edfc11b195f',
    value: 'NOT_REACHABLE',
    label: 'Nicht erreichbar',
    position: 2,
    color: 'sky',
  },
  {
    id: 'bdf74ac4-aa30-4605-bbad-984a9261235a',
    value: 'WRONG_CONTACT',
    label: 'Falscher Ansprechpartner',
    position: 3,
    color: 'purple',
  },
  {
    id: '57c5ac60-85f1-4161-8976-8e3bbd54a867',
    value: 'COMPETITOR',
    label: 'Wettbewerber',
    position: 4,
    color: 'red',
  },
  {
    id: 'e89fa71c-b837-4107-ba52-67d7b208c4c9',
    value: 'SPAM',
    label: 'Spam',
    position: 5,
    color: 'gray',
  },
  {
    id: 'e78d702d-9119-42b5-88c0-a651a3036cfb',
    value: 'OTHER',
    label: 'Sonstiges',
    position: 6,
    color: 'blue',
  },
] as const;

// Option labels and workflow names are not covered by the app translation
// catalog, so they are written in German, the product's only market.
export const LEAD_STATUS_OPTIONS = [
  {
    id: '0c85f58e-79d9-4095-bdd9-edfcff886f2a',
    value: 'NEW',
    label: 'Neu',
    position: 0,
    color: 'blue',
  },
  {
    id: '17c5ab25-7ea5-4ed7-9171-2c8a51f28fa5',
    value: 'CONTACTED',
    label: 'Kontaktiert',
    position: 1,
    color: 'sky',
  },
  {
    id: '2642e403-142e-4cd3-af19-b4c94a98d4d3',
    value: 'QUALIFIED',
    label: 'Qualifiziert',
    position: 2,
    color: 'turquoise',
  },
  {
    id: '1084423d-6d17-4820-82ff-99aac59c3215',
    value: 'CONVERTED',
    label: 'Umgewandelt',
    position: 3,
    color: 'green',
  },
  {
    id: '2ea23e39-8a06-445d-a4eb-01ac55631673',
    value: 'DISQUALIFIED',
    label: 'Disqualifiziert',
    position: 4,
    color: 'gray',
  },
] as const;

export const LEAD_SOURCE_OPTIONS = [
  {
    id: '461ed20b-9778-4943-a9e0-3b84331d7cd0',
    value: 'WEBSITE',
    label: 'Website',
    position: 0,
    color: 'blue',
  },
  {
    id: '66994910-e162-47cc-8e43-34441888b679',
    value: 'REFERRAL',
    label: 'Empfehlung',
    position: 1,
    color: 'green',
  },
  {
    id: 'd8edf855-be52-4fca-8c91-41573047b327',
    value: 'COLD_OUTREACH',
    label: 'Kaltakquise',
    position: 2,
    color: 'orange',
  },
  {
    id: '9ca27192-e372-4c2e-b242-5c776ea84763',
    value: 'EVENT',
    label: 'Veranstaltung',
    position: 3,
    color: 'purple',
  },
  {
    id: '3da789f4-73a2-4c2f-836e-1f3ef28c7685',
    value: 'OTHER',
    label: 'Sonstiges',
    position: 4,
    color: 'gray',
  },
] as const;

export default defineObject({
  universalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  nameSingular: 'lead',
  namePlural: 'leads',
  labelSingular: 'Lead',
  labelPlural: 'Leads',
  description: 'An unqualified contact that may become an opportunity',
  icon: 'IconTargetArrow',
  labelIdentifierFieldMetadataUniversalIdentifier:
    LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: LEAD_FIRST_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'firstName',
      label: 'First name',
      icon: 'IconUser',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_LAST_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'lastName',
      label: 'Last name',
      icon: 'IconUser',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'companyName',
      label: 'Company name',
      icon: 'IconBuildingSkyscraper',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.EMAILS,
      name: 'email',
      label: 'Email',
      icon: 'IconMail',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.PHONES,
      name: 'phone',
      label: 'Phone',
      icon: 'IconPhone',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'source',
      label: 'Source',
      icon: 'IconWorld',
      isNullable: true,
      options: [...LEAD_SOURCE_OPTIONS],
    },
    {
      universalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconProgress',
      defaultValue: "'NEW'",
      options: [...LEAD_STATUS_OPTIONS],
    },
    {
      universalIdentifier: LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'message',
      label: 'Message',
      icon: 'IconMessage',
      description: 'What the contact wrote in the web form',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_CONSENT_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'consentAt',
      label: 'Consent given at',
      icon: 'IconShieldCheck',
      description:
        'When the contact ticked the consent checkbox of the web form',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_SENDER_KEY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'senderKey',
      label: 'Sender key',
      icon: 'IconFingerprint',
      description:
        'Shortened hash of the sender address, used to limit web form entries',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_SCORE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'score',
      label: 'Score',
      icon: 'IconFlame',
      description:
        'Set automatically from 0 to 100; higher means more promising',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_SCORE_RATING_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'scoreRating',
      label: 'Rating',
      icon: 'IconTemperature',
      description: 'Set automatically: hot from 70, warm from 40',
      isNullable: true,
      options: buildScoreRatingOptions([
        'bf6b0cd3-8cce-426a-8dd2-318462886f9c',
        '39225092-be60-4459-9b4f-3ec6d43aa1cb',
        '9a24595d-b77d-4ad1-895b-f4200114314a',
      ]),
    },
    {
      universalIdentifier: LEAD_LAST_ACTIVITY_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'lastActivityAt',
      label: 'Last activity',
      icon: 'IconClockHour4',
      description:
        'Set automatically: newest of creation, status change and linked tasks and notes',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_STALE_SINCE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'staleSince',
      label: 'Stale since',
      icon: 'IconHourglassLow',
      description:
        'Set automatically when an open lead has had no activity for the number of days in the app settings',
      isNullable: true,
    },
    {
      universalIdentifier:
        LEAD_DISQUALIFICATION_REASON_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'disqualificationReason',
      label: 'Disqualification reason',
      icon: 'IconCircleX',
      description:
        'Why the lead was disqualified; options can be changed in the data model',
      isNullable: true,
      options: [...LEAD_DISQUALIFICATION_REASON_OPTIONS],
    },
  ],
});
