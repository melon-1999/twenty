import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { toMicros } from '../utils/money';
import { createApplicationRecordClient } from '../utils/record-client';
import {
  recomputeSalesGoalById,
  type SalesGoalSnapshot,
} from '../utils/recompute-sales-goals';

const hasInputChanged = (
  before: SalesGoalSnapshot,
  after: SalesGoalSnapshot,
): boolean =>
  before.startDate !== after.startDate ||
  before.endDate !== after.endDate ||
  before.ownerId !== after.ownerId ||
  toMicros(before.targetAmount) !== toMicros(after.targetAmount) ||
  before.targetAmount?.currencyCode !== after.targetAmount?.currencyCode;

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<SalesGoalSnapshot>>,
): Promise<void> => {
  const salesGoalIds = new Set<string>();

  for (const event of batch.events) {
    const { properties } = event;

    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    // This function writes the computed fields itself; reacting to that write
    // would loop.
    if (!after || (before && !hasInputChanged(before, after))) {
      continue;
    }

    salesGoalIds.add(event.recordId);
  }

  const client = createApplicationRecordClient();

  for (const salesGoalId of salesGoalIds) {
    await recomputeSalesGoalById(client, salesGoalId);
  }
};

export default defineLogicFunction({
  universalIdentifier: 'f9d0eeef-69fd-4bbe-9a93-9b47ef5ca107',
  name: 'on-sales-goal-changed',
  description:
    'Fills achieved amount and progress when a sales goal is created or its period, owner or target changes.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'salesGoal.*',
    batchMode: true,
  },
  handler,
});
