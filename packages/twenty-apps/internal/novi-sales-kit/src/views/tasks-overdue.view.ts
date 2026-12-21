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
  universalIdentifier: '0408c2d1-355b-41d0-ad18-f9f939864127',
  name: 'Overdue',
  objectUniversalIdentifier: task.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconAlertTriangle',
  position: 11,
  fields: [
    {
      universalIdentifier: 'ffa9788d-ce10-449d-8659-52ff4b2dc4fc',
      fieldMetadataUniversalIdentifier: task.fields.title.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: '7e89728c-acf1-422b-8388-c59b8219a172',
      fieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'e3fd1785-3ef8-48f3-bf09-2baa5a08461a',
      fieldMetadataUniversalIdentifier:
        task.fields.assignee.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'fd8e6cad-92e0-44a7-a5b1-7e903a3b68ee',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'e3caa444-9dd6-452b-87a3-198d77ce436c',
      fieldMetadataUniversalIdentifier: TASK_ACTIVITY_TYPE_FIELD_ID,
      position: 4,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'a09e9b84-4d0c-4726-a724-6ee30fec3a93',
      fieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_ID,
      position: 5,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '37e576df-3838-4409-8021-87bf23634b7f',
      fieldMetadataUniversalIdentifier: TASK_OUTCOME_FIELD_ID,
      position: 6,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'c1d1d1b5-52fb-42a2-ac6b-d8f2ce4ca0a4',
      fieldMetadataUniversalIdentifier: TASK_MISSING_FIELDS_FIELD_ID,
      position: 7,
      isVisible: true,
      size: 220,
    },
  ],
  filters: [
    {
      universalIdentifier: '4170e92a-74e6-4cb7-9f2d-a3b621962abc',
      fieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
      operand: ViewFilterOperand.IS_IN_PAST,
      value: '',
    },
    {
      universalIdentifier: '8a9c60a5-b0a9-47af-b24d-64d7c4752e5a',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      operand: ViewFilterOperand.IS_NOT,
      value: ['DONE'],
    },
  ],
});
