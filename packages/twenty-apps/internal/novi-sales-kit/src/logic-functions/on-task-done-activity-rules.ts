import { defineLogicFunction } from 'twenty-sdk/define';
import { enforceActivityRules } from '../utils/activity-rules';

export default defineLogicFunction({
  universalIdentifier: '7dc57453-67a4-4d13-bfb0-51982aa9b19e',
  name: 'on-task-done-activity-rules',
  description:
    'Reopens an activity marked as done while fields required for its type are empty, and names them on the task.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'task.updated',
    updatedFields: ['status'],
    batchMode: true,
  },
  handler: enforceActivityRules,
});
