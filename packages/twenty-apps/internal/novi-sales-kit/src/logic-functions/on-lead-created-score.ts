import { defineLogicFunction } from 'twenty-sdk/define';
import { scoreLeadsFromEvents } from '../utils/recompute-scores';

export default defineLogicFunction({
  universalIdentifier: 'd2dbc5cf-0071-444c-a5bc-8657594dddb3',
  name: 'on-lead-created-score',
  description: 'Recomputes the score and rating of the changed records.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lead.created',
    batchMode: true,
  },
  handler: scoreLeadsFromEvents,
});
