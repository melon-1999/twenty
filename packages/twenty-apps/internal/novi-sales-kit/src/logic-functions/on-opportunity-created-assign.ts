import { defineLogicFunction } from 'twenty-sdk/define';
import { assignNewDeals } from '../utils/assign-new-records';

export default defineLogicFunction({
  universalIdentifier: 'd649bb82-65d4-45e0-abd1-5a303c4eb56f',
  name: 'on-opportunity-created-assign',
  description: 'Gives a new deal without owner to the next team member in the lead rotation.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.created',
    batchMode: true,
  },
  handler: assignNewDeals,
});
