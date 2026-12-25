import { defineLogicFunction } from 'twenty-sdk/define';
import { enforceStageRequirements } from '../utils/enforce-stage-requirements';
import { syncDealStatus } from '../utils/sync-deal-status';

// Both read and write the stage, so they run one after the other instead of
// in two functions that answer the same event. A failed check is still thrown
// after the sync, so the run counts as failed.
const handler = async (
  batch: Parameters<typeof syncDealStatus>[0],
): Promise<void> => {
  try {
    await enforceStageRequirements(batch);
  } finally {
    await syncDealStatus(batch);
  }
};

export default defineLogicFunction({
  universalIdentifier: 'a3f42dc8-4756-492f-8903-60067b2dda00',
  name: 'on-opportunity-deal-status-changed',
  description:
    'Moves a deal back when required fields of its new stage are empty, keeps deal status, stage and pipeline in line and notes when the stage changed.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: ['stage', 'dealStatus', 'pipelineId'],
    batchMode: true,
  },
  handler,
});
