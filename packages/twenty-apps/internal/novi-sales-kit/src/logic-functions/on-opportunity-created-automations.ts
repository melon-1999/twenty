import { defineLogicFunction } from 'twenty-sdk/define';
import { runNewDealAutomations } from '../utils/sales-automations';

export default defineLogicFunction({
  universalIdentifier: '6d84ebea-5b24-4dab-b3c9-262370b57194',
  name: 'on-opportunity-created-automations',
  description:
    'Creates the first activity of a new deal from the active automation templates.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.created',
    batchMode: true,
  },
  handler: runNewDealAutomations,
});
