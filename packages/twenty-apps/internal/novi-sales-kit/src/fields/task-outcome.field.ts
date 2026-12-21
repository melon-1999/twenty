import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const TASK_OUTCOME_FIELD_ID = '2f64aef1-b074-460a-b0e2-2d261ad383fb';

export const TASK_OUTCOME_OPTIONS = [
  {
    id: '0928c0ff-6a98-4298-a3b5-6a87b546927f',
    value: 'REACHED',
    label: 'Erreicht',
    position: 0,
    color: 'green',
  },
  {
    id: '020af4cb-8ff8-4a5a-9d42-a745cb841826',
    value: 'NOT_REACHED',
    label: 'Nicht erreicht',
    position: 1,
    color: 'gray',
  },
  {
    id: 'b2d3aac7-05e2-4a96-9d9a-db1b8fd1c741',
    value: 'CALLBACK',
    label: 'Rückruf vereinbart',
    position: 2,
    color: 'yellow',
  },
  {
    id: 'a7ab06bb-3435-4220-b69c-c9df53a772d9',
    value: 'MEETING_BOOKED',
    label: 'Termin vereinbart',
    position: 3,
    color: 'blue',
  },
  {
    id: '1e70f285-cc47-4f9f-a462-efd2c7bb1375',
    value: 'NO_INTEREST',
    label: 'Kein Interesse',
    position: 4,
    color: 'red',
  },
] as const;

export default defineField({
  universalIdentifier: TASK_OUTCOME_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.SELECT,
  name: 'outcome',
  label: 'Outcome',
  description: 'What came out of the activity',
  icon: 'IconCircleCheck',
  isNullable: true,
  options: [...TASK_OUTCOME_OPTIONS],
});
