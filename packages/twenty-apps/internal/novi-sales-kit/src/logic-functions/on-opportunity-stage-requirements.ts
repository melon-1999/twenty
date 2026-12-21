import { defineLogicFunction } from 'twenty-sdk/define';
import { enforceStageRequirements } from '../utils/enforce-stage-requirements';

export default defineLogicFunction({
  universalIdentifier: '4b833385-2b4f-4108-86b3-1c3ad7b7a59a',
  name: 'on-opportunity-stage-requirements',
  description:
    'Moves a deal back when it entered a stage without the fields that stage requires, and tells the owner.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: ['stage'],
    batchMode: true,
  },
  handler: enforceStageRequirements,
});
