import { defineLogicFunction } from 'twenty-sdk/define';
import { runActivityDoneAutomations } from '../utils/sales-automations';

export default defineLogicFunction({
  universalIdentifier: 'f681ee30-532a-40d5-8bd4-9ba3ed5693f5',
  name: 'on-task-done-automations',
  description:
    'Plans the next activity of a deal when its last open activity is done, from the active automation templates.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'task.updated',
    updatedFields: ['status'],
    batchMode: true,
  },
  handler: runActivityDoneAutomations,
});
