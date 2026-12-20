import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { TASK_ACTIVITY_TYPE_FIELD_ID } from '../fields/task-activity-type.field';

const { task } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '7fc0e87e-c689-47f7-a086-5625457b22eb',
  name: 'Due this week',
  objectUniversalIdentifier: task.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconCalendarWeek',
  position: 12,
  fields: [
    {
      universalIdentifier: '7dfc2123-3ba0-42b8-9b70-baa78da9c302',
      fieldMetadataUniversalIdentifier: task.fields.title.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: '88a8d2cf-7815-4483-b06b-08f3da3d7770',
      fieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'a924a32e-b37f-4fe8-bebb-3f019c75cacc',
      fieldMetadataUniversalIdentifier: task.fields.assignee.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '6608c7f8-5c68-4b81-bfee-bd5dc23920bb',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '1c421335-ace9-4ea7-b611-66a8c2d1b663',
      fieldMetadataUniversalIdentifier: TASK_ACTIVITY_TYPE_FIELD_ID,
      position: 4,
      isVisible: true,
      size: 140,
    },
  ],
  filters: [
    {
      universalIdentifier: 'd4f665c5-b482-4db9-825e-96352631efa0',
      fieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
      operand: ViewFilterOperand.IS_RELATIVE,
      value: 'THIS_1_WEEK',
    },
    {
      universalIdentifier: '39685381-3c4c-4945-bd35-eb0f0ec5ed73',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      operand: ViewFilterOperand.IS_NOT,
      value: ['DONE'],
    },
  ],
});
