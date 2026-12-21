import { defineLogicFunction } from 'twenty-sdk/define';
import { assignNewLeads } from '../utils/assign-new-records';

export default defineLogicFunction({
  universalIdentifier: '1d45dcb2-abab-4cf1-bbb4-d803b194d779',
  name: 'on-lead-created-assign',
  description: 'Gives a new lead without owner to the next team member in the lead rotation.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lead.created',
    batchMode: true,
  },
  handler: assignNewLeads,
});
