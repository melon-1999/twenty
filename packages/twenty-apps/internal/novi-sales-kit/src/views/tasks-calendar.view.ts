import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewCalendarLayout,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { TASK_ACTIVITY_TYPE_FIELD_ID } from '../fields/task-activity-type.field';
import { TASK_PRIORITY_FIELD_ID } from '../fields/task-priority.field';

const { task } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: 'd819c5dd-c6fc-4bc6-b0f4-64e4568c55e1',
  name: 'Calendar',
  objectUniversalIdentifier: task.universalIdentifier,
  type: ViewType.CALENDAR,
  icon: 'IconCalendar',
  position: 14,
  calendarLayout: ViewCalendarLayout.WEEK,
  calendarFieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
  fields: [
    {
      universalIdentifier: '279f8101-d48e-433e-a52c-046d8eb0af43',
      fieldMetadataUniversalIdentifier: task.fields.title.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'cba887cd-df06-417a-8d87-1ee9f4a3c9e6',
      fieldMetadataUniversalIdentifier: TASK_ACTIVITY_TYPE_FIELD_ID,
      position: 1,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '85eaec67-9cfe-48bb-ba7c-372aa9e73d08',
      fieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_ID,
      position: 2,
      isVisible: true,
      size: 120,
    },
  ],
  filters: [
    {
      universalIdentifier: '614d7ce2-794a-447d-9ad6-49b22ff195a8',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      operand: ViewFilterOperand.IS_NOT,
      value: ['DONE'],
    },
  ],
});
