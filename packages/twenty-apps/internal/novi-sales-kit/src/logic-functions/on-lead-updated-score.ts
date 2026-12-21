import { defineLogicFunction } from 'twenty-sdk/define';
import { scoreLeadsFromEvents } from '../utils/recompute-scores';

export default defineLogicFunction({
  universalIdentifier: 'ee8caf6b-af60-4b01-b859-ed5d2c387f4a',
  name: 'on-lead-updated-score',
  description: 'Recomputes the score and rating of the changed records.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lead.updated',
    updatedFields: ['email', 'phone', 'companyName', 'source', 'status', 'message'],
    batchMode: true,
  },
  handler: scoreLeadsFromEvents,
});
