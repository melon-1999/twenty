import { TASK_MISSING_FIELDS_FIELD_ID } from '../fields/task-missing-fields.field';
import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { TASK_ACTIVITY_TYPE_FIELD_ID } from '../fields/task-activity-type.field';
import { TASK_OUTCOME_FIELD_ID } from '../fields/task-outcome.field';
import { TASK_PRIORITY_FIELD_ID } from '../fields/task-priority.field';

const { task } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '1d741469-42b4-4be1-b312-f90697ac2c59',
  name: 'Due today',
  objectUniversalIdentifier: task.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconCalendarEvent',
  position: 10,
  fields: [
    {
      universalIdentifier: '0979237e-9935-462e-a913-5d8d99dfdb0a',
      fieldMetadataUniversalIdentifier: task.fields.title.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: '11ba24e5-5506-49ca-a107-293b53ba11e8',
      fieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '63d95ca5-93aa-41ff-943d-1aace0676966',
      fieldMetadataUniversalIdentifier:
        task.fields.assignee.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '5ab06851-0c4c-447c-93f1-aaaa3274cf18',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'b6389e3c-016d-4f2b-a165-0076ef11e400',
      fieldMetadataUniversalIdentifier: TASK_ACTIVITY_TYPE_FIELD_ID,
      position: 4,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'a7adeee9-7f9f-4df8-b23f-bfd7f5ec59da',
      fieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_ID,
      position: 5,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: 'c0f12e10-5656-447a-87e3-332d2d1e7f65',
      fieldMetadataUniversalIdentifier: TASK_OUTCOME_FIELD_ID,
      position: 6,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '114e0e25-ecef-413c-9e3b-509c736543cb',
      fieldMetadataUniversalIdentifier: TASK_MISSING_FIELDS_FIELD_ID,
      position: 7,
      isVisible: true,
      size: 220,
    },
  ],
  filters: [
    {
      universalIdentifier: '2224a89f-3b96-4bd0-bdc0-e9acf92cea50',
      fieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
      operand: ViewFilterOperand.IS_TODAY,
      value: '',
    },
    {
      universalIdentifier: '3fa85fdf-23b7-4bf7-a2da-489db6d936e4',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      operand: ViewFilterOperand.IS_NOT,
      value: ['DONE'],
    },
  ],
});
