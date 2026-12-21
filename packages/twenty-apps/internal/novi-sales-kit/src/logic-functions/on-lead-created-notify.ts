import { defineLogicFunction } from 'twenty-sdk/define';
import { notifyLeadAssigned } from '../utils/notifications';

export default defineLogicFunction({
  universalIdentifier: 'a3ca43e8-b2be-4fd9-a634-96113d0f858e',
  name: 'on-lead-created-notify',
  description:
    'Notifies the owner of a new lead that someone else created or assigned.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lead.created',
    batchMode: true,
  },
  handler: notifyLeadAssigned,
});
