import { defineLogicFunction } from 'twenty-sdk/define';
import { scoreDealsFromEvents } from '../utils/recompute-scores';

export default defineLogicFunction({
  universalIdentifier: 'a0df7b91-e8b9-45ae-83f2-4a17a59b2c43',
  name: 'on-opportunity-created-score',
  description: 'Recomputes the score and rating of the changed records.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.created',
    batchMode: true,
  },
  handler: scoreDealsFromEvents,
});
