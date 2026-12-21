import { defineLogicFunction } from 'twenty-sdk/define';
import { notifyTaskAssigned } from '../utils/notifications';

export default defineLogicFunction({
  universalIdentifier: 'ebd7c828-8b9d-457f-a0e5-6342dc8e7660',
  name: 'on-task-created-notify',
  description: 'Notifies the assignee of a new task that someone else created.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'task.created',
    batchMode: true,
  },
  handler: notifyTaskAssigned,
});
