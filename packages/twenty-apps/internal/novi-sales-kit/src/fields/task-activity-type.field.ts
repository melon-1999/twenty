import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const TASK_ACTIVITY_TYPE_FIELD_ID =
  '05528401-20ab-4489-99fc-f6508e8adf82';

export const DEFAULT_ACTIVITY_TYPE = 'TASK';

export const ACTIVITY_TYPE_OPTIONS = [
  {
    id: 'f563cc08-5204-4a85-9e35-52d7da558bb4',
    value: 'TASK',
    label: 'Aufgabe',
    position: 0,
    color: 'gray',
  },
  {
    id: '21464595-7f72-4c45-a039-322fe711bc42',
    value: 'CALL',
    label: 'Anruf',
    position: 1,
    color: 'green',
  },
  {
    id: '4e67148b-8286-4133-84bb-65dd49b83e40',
    value: 'MEETING',
    label: 'Meeting',
    position: 2,
    color: 'blue',
  },
  {
    id: '4e3b9155-e11c-4314-bbe3-d89dd221cb96',
    value: 'EMAIL',
    label: 'E-Mail',
    position: 3,
    color: 'sky',
  },
  {
    id: '10a1b429-cd22-4f00-b5ad-5415f91fc9d1',
    value: 'DEADLINE',
    label: 'Frist',
    position: 4,
    color: 'red',
  },
  {
    id: '0b352299-c4f1-440b-b18b-a838002db7b0',
    value: 'LUNCH',
    label: 'Mittagessen',
    position: 5,
    color: 'orange',
  },
] as const;

export default defineField({
  universalIdentifier: TASK_ACTIVITY_TYPE_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.SELECT,
  name: 'activityType',
  label: 'Activity type',
  description: 'What kind of activity the task is',
  icon: 'IconCategory',
  isNullable: true,
  defaultValue: "'TASK'",
  options: [...ACTIVITY_TYPE_OPTIONS],
});
