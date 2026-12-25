import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import {
  fetchOpportunityIdsOfTask,
  recomputeNextActivity,
} from '../utils/next-activity';
import { createApplicationRecordClient } from '../utils/record-client';

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<{ id?: string | null }>>,
): Promise<void> => {
  const client = createApplicationRecordClient();
  const opportunityIds = new Set<string>();

  for (const event of batch.events) {
    for (const opportunityId of await fetchOpportunityIdsOfTask(
      client,
      event.recordId,
    )) {
      opportunityIds.add(opportunityId);
    }
  }

  for (const opportunityId of opportunityIds) {
    await recomputeNextActivity(client, opportunityId);
  }
};

export default defineLogicFunction({
  universalIdentifier: 'ba2efe3d-feb4-4499-bf6a-b031002cc309',
  name: 'on-task-changed-next-activity',
  description: 'Keeps the next activity of a deal in line with its tasks.',
  timeoutSeconds: 120,
  databaseEventTriggerSettings: {
    eventName: 'task.*',
    batchMode: true,
  },
  handler,
});
