import { defineLogicFunction } from 'twenty-sdk/define';
import { runDealWonAutomations } from '../utils/sales-automations';

export default defineLogicFunction({
  universalIdentifier: 'f8030598-e8fa-4877-b757-1553bcfc61f9',
  name: 'on-opportunity-won-automations',
  description:
    'Creates an activity when a deal is won, from the active automation templates.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: ['dealStatus'],
    batchMode: true,
  },
  handler: runDealWonAutomations,
});
