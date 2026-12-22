import { defineObject, FieldType } from 'twenty-sdk/define';
import {
  ACTIVITY_TYPE_OPTIONS,
  DEFAULT_ACTIVITY_TYPE,
} from '../fields/task-activity-type.field';

export const SALES_AUTOMATION_UNIVERSAL_IDENTIFIER =
  'b7148f2c-849a-442d-9754-c60308d905c3';

export const SALES_AUTOMATION_NAME_FIELD_ID =
  '4a493ef7-a88d-496d-8b04-5d93210f3a2e';
export const SALES_AUTOMATION_TRIGGER_FIELD_ID =
  '1f217e7b-1556-4b9f-af09-1a3a6ea072be';
export const SALES_AUTOMATION_STAGE_FIELD_ID =
  '5a1dd16e-ea98-47cc-b534-7b58d5e18a49';
export const SALES_AUTOMATION_PIPELINE_FIELD_ID =
  '1a69a74f-eeff-401c-acc8-0e8c2204c6e5';
export const SALES_AUTOMATION_TASK_TITLE_FIELD_ID =
  '72ca1de8-6c04-4c2f-b1b0-af2412296b60';
export const SALES_AUTOMATION_ACTIVITY_TYPE_FIELD_ID =
  '799e7d4f-97ac-4b55-9919-1eff24cdc052';
export const SALES_AUTOMATION_DUE_IN_DAYS_FIELD_ID =
  'fbe04e74-1b6e-4617-b814-91d043a2c6e5';
export const SALES_AUTOMATION_IS_ACTIVE_FIELD_ID =
  'c8cb93fb-44da-4dea-bf5f-b3a83f50999a';
export const SALES_AUTOMATION_DESCRIPTION_FIELD_ID =
  'a3110589-b2da-49d6-a80d-ec1463b71bad';

export const AUTOMATION_TRIGGER = {
  NEW_DEAL: 'NEW_DEAL',
  STAGE_CHANGED: 'STAGE_CHANGED',
  ACTIVITY_DONE: 'ACTIVITY_DONE',
  NEW_LEAD: 'NEW_LEAD',
  DEAL_WON: 'DEAL_WON',
} as const;

export type AutomationTrigger =
  (typeof AUTOMATION_TRIGGER)[keyof typeof AUTOMATION_TRIGGER];

const ACTIVITY_TYPE_OPTION_IDS = [
  'cb6ca9f7-c7c7-4b83-b521-afbd94912f23',
  '7e6694bc-65cb-4aa2-8d3d-fe878c64b5d9',
  '0efba64c-c1b0-4bee-8c5f-1009cfa235ef',
  'fb1e9c45-5119-46e7-b3d7-34a0fda04a11',
  '260ddc07-5b36-44fe-9710-817e411b1e76',
  '1892f6f9-1fab-41e2-a3ad-8280698514cf',
];

export default defineObject({
  universalIdentifier: SALES_AUTOMATION_UNIVERSAL_IDENTIFIER,
  nameSingular: 'salesAutomation',
  namePlural: 'salesAutomations',
  labelSingular: 'Automation template',
  labelPlural: 'Automation templates',
  description:
    'Ready-made automations that create a follow-up activity; switch one on to use it',
  icon: 'IconBolt',
  labelIdentifierFieldMetadataUniversalIdentifier:
    SALES_AUTOMATION_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: SALES_AUTOMATION_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: SALES_AUTOMATION_TRIGGER_FIELD_ID,
      type: FieldType.SELECT,
      name: 'trigger',
      label: 'Trigger',
      icon: 'IconPlayerPlay',
      defaultValue: `'${AUTOMATION_TRIGGER.NEW_DEAL}'`,
      options: [
        {
          id: '992bafad-6527-4a0c-bb2b-5ce956a71c9f',
          value: AUTOMATION_TRIGGER.NEW_DEAL,
          label: 'Neuer Deal',
          position: 0,
          color: 'green',
        },
        {
          id: '4c950216-e8fd-470f-bf6e-e017afb1b383',
          value: AUTOMATION_TRIGGER.STAGE_CHANGED,
          label: 'Phasenwechsel',
          position: 1,
          color: 'blue',
        },
        {
          id: 'ee45ab21-3ab1-4694-9830-ce76f0136c41',
          value: AUTOMATION_TRIGGER.ACTIVITY_DONE,
          label: 'Aktivität erledigt',
          position: 2,
          color: 'purple',
        },
        {
          id: 'a50677c5-6356-4ab8-968c-cfa56dbca047',
          value: AUTOMATION_TRIGGER.NEW_LEAD,
          label: 'Neuer Lead',
          position: 3,
          color: 'orange',
        },
        {
          id: 'fca69256-bf7e-438c-b337-16dcd6381d7c',
          value: AUTOMATION_TRIGGER.DEAL_WON,
          label: 'Deal gewonnen',
          position: 4,
          color: 'turquoise',
        },
      ],
    },
    {
      universalIdentifier: SALES_AUTOMATION_STAGE_FIELD_ID,
      type: FieldType.TEXT,
      name: 'stage',
      label: 'Stage',
      description:
        'For a stage change: name of the stage as shown on the board, empty for every stage',
      icon: 'IconProgress',
      isNullable: true,
    },
    {
      universalIdentifier: SALES_AUTOMATION_PIPELINE_FIELD_ID,
      type: FieldType.TEXT,
      name: 'pipeline',
      label: 'Pipeline',
      description:
        'For deals: name of the pipeline, "Standard" for the standard pipeline, empty for every pipeline',
      icon: 'IconLayoutKanban',
      isNullable: true,
    },
    {
      universalIdentifier: SALES_AUTOMATION_TASK_TITLE_FIELD_ID,
      type: FieldType.TEXT,
      name: 'taskTitle',
      label: 'Activity title',
      description: 'The name of the deal or lead is added after a colon',
      icon: 'IconCheckbox',
    },
    {
      universalIdentifier: SALES_AUTOMATION_ACTIVITY_TYPE_FIELD_ID,
      type: FieldType.SELECT,
      name: 'activityType',
      label: 'Activity type',
      icon: 'IconCategory',
      defaultValue: `'${DEFAULT_ACTIVITY_TYPE}'`,
      options: ACTIVITY_TYPE_OPTIONS.map((option, index) => ({
        ...option,
        id: ACTIVITY_TYPE_OPTION_IDS[index],
      })),
    },
    {
      universalIdentifier: SALES_AUTOMATION_DUE_IN_DAYS_FIELD_ID,
      type: FieldType.NUMBER,
      name: 'dueInDays',
      label: 'Due in days',
      icon: 'IconCalendarDue',
      defaultValue: 1,
    },
    {
      universalIdentifier: SALES_AUTOMATION_IS_ACTIVE_FIELD_ID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCheck',
      defaultValue: false,
    },
    {
      universalIdentifier: SALES_AUTOMATION_DESCRIPTION_FIELD_ID,
      type: FieldType.TEXT,
      name: 'description',
      label: 'Description',
      icon: 'IconFileText',
      isNullable: true,
    },
  ],
});
