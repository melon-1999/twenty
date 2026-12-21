import { defineLogicFunction } from 'twenty-sdk/define';
import { notifyDealChanges } from '../utils/notifications';

export default defineLogicFunction({
  universalIdentifier: '095c5c57-7956-4fc5-a7ef-8e698f54ecfc',
  name: 'on-opportunity-changed-notify',
  description:
    'Notifies followers of a deal about changes and the new owner about the handover.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: [
      'stage',
      'dealStatus',
      'amount',
      'closeDate',
      'ownerId',
      'lostReason',
    ],
    batchMode: true,
  },
  handler: notifyDealChanges,
});
