import { defineLogicFunction } from 'twenty-sdk/define';
import { syncOpportunityForecast } from '../utils/sync-opportunity-forecast';

export default defineLogicFunction({
  universalIdentifier: 'b2cb373b-d1bc-46e2-a359-7221c607d687',
  name: 'on-opportunity-forecast-changed',
  description:
    'Presets the win probability from the stage and keeps the weighted amount in sync.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: ['stage', 'amount', 'probability'],
    batchMode: true,
  },
  handler: syncOpportunityForecast,
});
