import { defineLogicFunction } from 'twenty-sdk/define';
import { runNewLeadAutomations } from '../utils/sales-automations';

export default defineLogicFunction({
  universalIdentifier: '588d7650-9452-4c8c-86c7-f2a7c6300bf6',
  name: 'on-lead-created-automations',
  description:
    'Creates the first activity of a new lead from the active automation templates.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lead.created',
    batchMode: true,
  },
  handler: runNewLeadAutomations,
});
