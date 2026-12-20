import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { type Money, toMicros } from '../utils/money';
import { createRecordClient } from '../utils/record-client';
import { recomputeAllSalesGoals } from '../utils/recompute-sales-goals';

type OpportunitySnapshot = {
  dealStatus?: string | null;
  closeDate?: string | null;
  ownerId?: string | null;
  amount?: Money | null;
};

const affectsGoals = (
  before: OpportunitySnapshot,
  after: OpportunitySnapshot,
): boolean =>
  before.dealStatus !== after.dealStatus ||
  before.closeDate !== after.closeDate ||
  before.ownerId !== after.ownerId ||
  toMicros(before.amount) !== toMicros(after.amount) ||
  before.amount?.currencyCode !== after.amount?.currencyCode;

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<OpportunitySnapshot>>,
): Promise<void> => {
  // The forecast functions write to opportunities too; those updates must not
  // trigger a recompute of every goal.
  const hasRelevantEvent = batch.events.some(({ properties }) => {
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    return !before || !after || affectsGoals(before, after);
  });

  if (hasRelevantEvent) {
    await recomputeAllSalesGoals(createRecordClient());
  }
};

export default defineLogicFunction({
  universalIdentifier: 'e1f14b4a-e0b4-45d7-a81d-b8f8f0979905',
  name: 'on-opportunity-changed-goals',
  description:
    'Recomputes the achieved amount of the sales goals when won revenue changes.',
  timeoutSeconds: 120,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.*',
    batchMode: true,
  },
  handler,
});
