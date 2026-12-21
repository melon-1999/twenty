import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const TASK_PRIORITY_FIELD_ID = 'd2a2fb78-1be5-47f8-9a02-54bcad685071';

export const DEFAULT_TASK_PRIORITY = 'MEDIUM';

export const TASK_PRIORITY_OPTIONS = [
  {
    id: '357dce0e-1ab0-4b89-ab2a-ecdd7a7be4f6',
    value: 'HIGH',
    label: 'Hoch',
    position: 0,
    color: 'red',
  },
  {
    id: '63b015db-61bc-449a-9323-e8da61dd74fa',
    value: 'MEDIUM',
    label: 'Mittel',
    position: 1,
    color: 'yellow',
  },
  {
    id: '9adc54b0-be67-4a14-bdc6-cff72c0f1892',
    value: 'LOW',
    label: 'Niedrig',
    position: 2,
    color: 'gray',
  },
] as const;

export default defineField({
  universalIdentifier: TASK_PRIORITY_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.SELECT,
  name: 'priority',
  label: 'Priority',
  description: 'How urgent the task is',
  icon: 'IconFlag',
  isNullable: true,
  defaultValue: `'${DEFAULT_TASK_PRIORITY}'`,
  options: [...TASK_PRIORITY_OPTIONS],
});
