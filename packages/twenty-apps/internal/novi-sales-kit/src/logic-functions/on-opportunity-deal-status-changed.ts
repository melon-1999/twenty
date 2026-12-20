import { defineLogicFunction } from 'twenty-sdk/define';
import { syncDealStatus } from '../utils/sync-deal-status';

export default defineLogicFunction({
  universalIdentifier: 'a3f42dc8-4756-492f-8903-60067b2dda00',
  name: 'on-opportunity-deal-status-changed',
  description: 'Keeps the deal status and the won stage in line.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: ['stage', 'dealStatus'],
    batchMode: true,
  },
  handler: syncDealStatus,
});
