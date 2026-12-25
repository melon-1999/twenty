import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { recomputeNextActivity } from '../utils/next-activity';
import { createApplicationRecordClient } from '../utils/record-client';

type TaskTargetSnapshot = { targetOpportunityId?: string | null };

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<TaskTargetSnapshot>>,
): Promise<void> => {
  const client = createApplicationRecordClient();
  const opportunityIds = new Set<string>();

  for (const { properties } of batch.events) {
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    for (const snapshot of [before, after]) {
      if (snapshot?.targetOpportunityId) {
        opportunityIds.add(snapshot.targetOpportunityId);
      }
    }
  }

  for (const opportunityId of opportunityIds) {
    await recomputeNextActivity(client, opportunityId);
  }
};

export default defineLogicFunction({
  universalIdentifier: '7cc69097-b007-4f63-a64d-61cf81b68861',
  name: 'on-task-target-changed-next-activity',
  description:
    'Keeps the next activity of a deal in line when a task is linked to or unlinked from it.',
  timeoutSeconds: 120,
  databaseEventTriggerSettings: {
    eventName: 'taskTarget.*',
    batchMode: true,
  },
  handler,
});
