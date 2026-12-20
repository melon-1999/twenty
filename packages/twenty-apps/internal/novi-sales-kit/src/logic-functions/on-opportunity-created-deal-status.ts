import { defineLogicFunction } from 'twenty-sdk/define';
import { syncDealStatus } from '../utils/sync-deal-status';

export default defineLogicFunction({
  universalIdentifier: '09f6b8e9-ce60-40a7-a70f-8ae317653b94',
  name: 'on-opportunity-created-deal-status',
  description: 'Keeps the deal status and the won stage in line and notes when the stage changed.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.created',
    batchMode: true,
  },
  handler: syncDealStatus,
});
