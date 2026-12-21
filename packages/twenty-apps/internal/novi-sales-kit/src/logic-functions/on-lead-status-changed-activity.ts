import { defineLogicFunction } from 'twenty-sdk/define';
import { markLeadStatusActivity } from '../utils/stale-leads';

export default defineLogicFunction({
  universalIdentifier: 'af8c9d0e-83af-4d0d-bc10-0bf2279c8d8a',
  name: 'on-lead-status-changed-activity',
  description: 'Counts a status change as activity and clears the stale mark.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lead.updated',
    updatedFields: ['status'],
    batchMode: true,
  },
  handler: markLeadStatusActivity,
});
