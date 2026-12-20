import { defineLogicFunction } from 'twenty-sdk/define';
import { syncOpportunityForecast } from '../utils/sync-opportunity-forecast';

export default defineLogicFunction({
  universalIdentifier: '520dd11f-6ac5-4ac2-b772-f3449b404501',
  name: 'on-opportunity-created-forecast',
  description:
    'Presets the win probability from the stage and keeps the weighted amount in sync.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.created',
    batchMode: true,
  },
  handler: syncOpportunityForecast,
});
