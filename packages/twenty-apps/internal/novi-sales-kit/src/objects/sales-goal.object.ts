import { defineObject, FieldType } from 'twenty-sdk/define';

export const SALES_GOAL_UNIVERSAL_IDENTIFIER =
  '2a77ba73-b0c4-4f04-9d92-00684aaead54';

export const SALES_GOAL_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '02b0d557-0bc4-44ed-bd82-3dcb2b0490b7';
export const SALES_GOAL_START_DATE_FIELD_UNIVERSAL_IDENTIFIER =
  'a3fc159e-8ee0-4420-bc08-dfe032ffa9b4';
export const SALES_GOAL_END_DATE_FIELD_UNIVERSAL_IDENTIFIER =
  'fb039dbf-557c-49d6-9deb-4057c6e739f1';
export const SALES_GOAL_TARGET_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER =
  '9f560b8a-aded-4a2f-80b8-93ef08fb90f7';
export const SALES_GOAL_ACHIEVED_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER =
  '7ea74d5f-fde7-4cf2-a0d2-bda8f4e0529d';
export const SALES_GOAL_PROGRESS_PERCENT_FIELD_UNIVERSAL_IDENTIFIER =
  'a7120e8d-4e13-434c-a79a-d5696392b4f1';

export default defineObject({
  universalIdentifier: SALES_GOAL_UNIVERSAL_IDENTIFIER,
  nameSingular: 'salesGoal',
  namePlural: 'salesGoals',
  labelSingular: 'Sales goal',
  labelPlural: 'Sales goals',
  description: 'Revenue to win within a period, for the team or one owner',
  icon: 'IconTarget',
  labelIdentifierFieldMetadataUniversalIdentifier:
    SALES_GOAL_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: SALES_GOAL_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: SALES_GOAL_START_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'startDate',
      label: 'Start date',
      icon: 'IconCalendarEvent',
      isNullable: true,
    },
    {
      universalIdentifier: SALES_GOAL_END_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE,
      name: 'endDate',
      label: 'End date',
      icon: 'IconCalendarDue',
      isNullable: true,
    },
    {
      universalIdentifier: SALES_GOAL_TARGET_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'targetAmount',
      label: 'Target amount',
      description: 'Won revenue the goal asks for',
      icon: 'IconTarget',
      isNullable: true,
    },
    {
      universalIdentifier:
        SALES_GOAL_ACHIEVED_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.CURRENCY,
      name: 'achievedAmount',
      label: 'Achieved amount',
      description:
        'Won opportunities closing within the period, set automatically',
      icon: 'IconTrophy',
      isNullable: true,
    },
    {
      universalIdentifier:
        SALES_GOAL_PROGRESS_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'progressPercent',
      label: 'Progress (%)',
      description: 'Achieved amount as a share of the target, set automatically',
      icon: 'IconPercentage',
      isNullable: true,
    },
  ],
});
