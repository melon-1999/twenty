import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const PERSON_EMAIL_TRACKING_FIELD_ID =
  'fd70a7cc-c540-47fc-ad2b-86b28d179598';

export const EMAIL_TRACKING = {
  ALL: 'ALL',
  CLICKS: 'CLICKS',
  NONE: 'NONE',
} as const;

export type EmailTrackingLevel =
  (typeof EMAIL_TRACKING)[keyof typeof EMAIL_TRACKING];

export default defineField({
  universalIdentifier: PERSON_EMAIL_TRACKING_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.SELECT,
  name: 'emailTracking',
  label: 'Email tracking',
  description:
    'What sequence emails may measure for this person. Empty means the app setting applies.',
  icon: 'IconEye',
  isNullable: true,
  options: [
    {
      id: 'd1475846-a3d5-47db-9258-4ec6ac0481fc',
      value: EMAIL_TRACKING.ALL,
      label: 'Öffnungen und Klicks',
      position: 0,
      color: 'green',
    },
    {
      id: '31513aba-c723-44ea-b413-4319df75d1ec',
      value: EMAIL_TRACKING.CLICKS,
      label: 'Nur Klicks',
      position: 1,
      color: 'blue',
    },
    {
      id: 'df818e9b-c482-4240-8b9b-a77f8f2a0cd6',
      value: EMAIL_TRACKING.NONE,
      label: 'Kein Tracking',
      position: 2,
      color: 'gray',
    },
  ],
});
