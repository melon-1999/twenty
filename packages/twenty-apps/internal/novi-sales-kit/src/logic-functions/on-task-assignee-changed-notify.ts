import { defineLogicFunction } from 'twenty-sdk/define';
import { notifyTaskAssigned } from '../utils/notifications';

export default defineLogicFunction({
  universalIdentifier: 'c45d6fbd-0f6a-49f1-9c03-263737d5db55',
  name: 'on-task-assignee-changed-notify',
  description: 'Notifies the new assignee of a task.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'task.updated',
    updatedFields: ['assigneeId'],
    batchMode: true,
  },
  handler: notifyTaskAssigned,
});
