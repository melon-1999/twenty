import { defineLogicFunction } from 'twenty-sdk/define';
import { notifyLeadAssigned } from '../utils/notifications';

export default defineLogicFunction({
  universalIdentifier: '42d89327-2905-45c8-a7fb-5b6df842deee',
  name: 'on-lead-owner-changed-notify',
  description: 'Notifies the new owner of a lead.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lead.updated',
    updatedFields: ['ownerId'],
    batchMode: true,
  },
  handler: notifyLeadAssigned,
});
