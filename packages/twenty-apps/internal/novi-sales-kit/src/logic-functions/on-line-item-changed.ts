import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createApplicationRecordClient } from '../utils/record-client';
import { recomputeOpportunityLineItems } from '../utils/recompute-line-items';

type LineItemSnapshot = { opportunityId?: string | null };

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<LineItemSnapshot>>,
): Promise<void> => {
  const opportunityIds = new Set<string>();

  // A line item moved to another opportunity changes both sums.
  for (const event of batch.events) {
    const { properties } = event;

    for (const snapshot of [
      'before' in properties ? properties.before : undefined,
      'after' in properties ? properties.after : undefined,
    ]) {
      if (snapshot?.opportunityId) {
        opportunityIds.add(snapshot.opportunityId);
      }
    }
  }

  const client = createApplicationRecordClient();

  for (const opportunityId of opportunityIds) {
    await recomputeOpportunityLineItems(client, opportunityId);
  }
};

export default defineLogicFunction({
  universalIdentifier: '5ef70574-256c-46fe-9b01-bdac285bc136',
  name: 'on-line-item-changed',
  description:
    'Fills line item price and total and keeps the line items total on the opportunity in sync.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'lineItem.*',
    batchMode: true,
  },
  handler,
});
