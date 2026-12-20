import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_LOST_REASON_FIELD_ID =
  '5a57a9da-d2bf-4be1-9b74-92a0680e5b2b';

export const LOST_REASON_OPTIONS = [
  {
    id: 'f3af7e99-c439-427f-9b54-39f190e1411f',
    value: 'PRICE',
    label: 'Preis',
    position: 0,
    color: 'orange',
  },
  {
    id: '846aa1d9-5908-4ef7-9889-823565406d03',
    value: 'COMPETITOR',
    label: 'Wettbewerber',
    position: 1,
    color: 'red',
  },
  {
    id: '98438c9a-34bc-42a4-9e71-58a164ac937a',
    value: 'NO_NEED',
    label: 'Kein Bedarf',
    position: 2,
    color: 'gray',
  },
  {
    id: '7cdf78d6-418a-403d-9376-fd49009680d2',
    value: 'NO_BUDGET',
    label: 'Kein Budget',
    position: 3,
    color: 'yellow',
  },
  {
    id: '3302cab3-fa80-4704-af29-4758da865f67',
    value: 'TIMING',
    label: 'Zeitpunkt',
    position: 4,
    color: 'blue',
  },
  {
    id: 'b4b4bb70-af96-4d1e-918d-12c288587f8a',
    value: 'NO_RESPONSE',
    label: 'Keine Rückmeldung',
    position: 5,
    color: 'purple',
  },
  {
    id: '73b2fd44-3a30-4d4c-8421-fbe80943ff33',
    value: 'OTHER',
    label: 'Sonstiges',
    position: 6,
    color: 'sky',
  },
] as const;

export default defineField({
  universalIdentifier: OPPORTUNITY_LOST_REASON_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'lostReason',
  label: 'Lost reason',
  description: 'Why the deal was lost',
  icon: 'IconMoodSad',
  isNullable: true,
  options: [...LOST_REASON_OPTIONS],
});
