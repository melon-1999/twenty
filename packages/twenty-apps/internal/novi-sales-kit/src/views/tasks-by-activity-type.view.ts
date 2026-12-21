import {
  AggregateOperations,
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { TASK_ACTIVITY_TYPE_FIELD_ID } from '../fields/task-activity-type.field';
import { TASK_PRIORITY_FIELD_ID } from '../fields/task-priority.field';

const { task } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '1dd63ca8-deed-4016-9078-60f8831a35e7',
  name: 'By activity type',
  objectUniversalIdentifier: task.universalIdentifier,
  type: ViewType.KANBAN,
  icon: 'IconCategory',
  position: 13,
  mainGroupByFieldMetadataUniversalIdentifier: TASK_ACTIVITY_TYPE_FIELD_ID,
  kanbanAggregateOperation: AggregateOperations.COUNT,
  kanbanAggregateOperationFieldMetadataUniversalIdentifier:
    task.fields.id.universalIdentifier,
  fields: [
    {
      universalIdentifier: '29a84eb7-daf6-48be-98b8-8d18117c47a4',
      fieldMetadataUniversalIdentifier: task.fields.title.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: '8da3a7da-4658-457e-a025-f91593add962',
      fieldMetadataUniversalIdentifier: task.fields.dueAt.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '27647d54-db76-40a1-867c-30273e2d48eb',
      fieldMetadataUniversalIdentifier: task.fields.assignee.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '40dcf2d4-b343-4cc4-bae6-83f8e579a38f',
      fieldMetadataUniversalIdentifier: TASK_PRIORITY_FIELD_ID,
      position: 3,
      isVisible: true,
      size: 120,
    },
  ],
  groups: [
    {
      universalIdentifier: '688a2654-d2d8-4232-a645-ceb7d3dc0b3c',
      fieldValue: 'TASK',
      position: 0,
      isVisible: true,
    },
    {
      universalIdentifier: '29dae8ca-69a9-4051-96fe-a17816fd7c91',
      fieldValue: 'CALL',
      position: 1,
      isVisible: true,
    },
    {
      universalIdentifier: 'f148cf5c-4b9d-45c8-927b-8f30d150b48a',
      fieldValue: 'MEETING',
      position: 2,
      isVisible: true,
    },
    {
      universalIdentifier: 'b623c202-412a-4561-a12d-9b4ab29dcb1a',
      fieldValue: 'EMAIL',
      position: 3,
      isVisible: true,
    },
    {
      universalIdentifier: 'ad0faa79-45af-4c13-b1e9-23d8adbe6d2a',
      fieldValue: 'DEADLINE',
      position: 4,
      isVisible: true,
    },
    {
      universalIdentifier: '37377a19-cb71-48f9-b693-62e5eaeba776',
      fieldValue: 'LUNCH',
      position: 5,
      isVisible: true,
    },
  ],
  filters: [
    {
      universalIdentifier: 'd9feb24b-5492-4a4d-8503-325b5763343e',
      fieldMetadataUniversalIdentifier: task.fields.status.universalIdentifier,
      operand: ViewFilterOperand.IS_NOT,
      value: ['DONE'],
    },
  ],
});
