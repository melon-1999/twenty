import { defineLogicFunction } from 'twenty-sdk/define';
import { runStageChangeAutomations } from '../utils/sales-automations';

export default defineLogicFunction({
  universalIdentifier: 'a52ffc50-14d9-41a8-8d56-4b3e276ca3cc',
  name: 'on-opportunity-stage-automations',
  description:
    'Creates an activity when a deal enters a stage, from the active automation templates.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: ['stage'],
    batchMode: true,
  },
  handler: runStageChangeAutomations,
});
