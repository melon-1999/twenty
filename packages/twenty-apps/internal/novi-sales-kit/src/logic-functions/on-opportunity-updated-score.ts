import { defineLogicFunction } from 'twenty-sdk/define';
import { scoreDealsFromEvents } from '../utils/recompute-scores';

export default defineLogicFunction({
  universalIdentifier: '5832d4a1-7614-4c79-9f1e-0fe75e8a8e44',
  name: 'on-opportunity-updated-score',
  description: 'Recomputes the score and rating of the changed records.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: [
      'amount',
      'closeDate',
      'pointOfContactId',
      'companyId',
      'probability',
      'activityStatus',
      'dealStatus',
      'stageChangedAt',
    ],
    batchMode: true,
  },
  handler: scoreDealsFromEvents,
});
