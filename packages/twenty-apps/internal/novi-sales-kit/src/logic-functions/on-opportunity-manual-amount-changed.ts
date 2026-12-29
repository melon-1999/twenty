import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createApplicationRecordClient } from '../utils/record-client';
import { recomputeOpportunityLineItems } from '../utils/recompute-line-items';

type OpportunitySnapshot = { isAmountManual?: boolean | null };

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<OpportunitySnapshot>>,
): Promise<void> => {
  const client = createApplicationRecordClient();

  for (const { recordId, properties } of batch.events) {
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    if (before?.isAmountManual === true && after?.isAmountManual !== true) {
      await recomputeOpportunityLineItems(client, recordId);
    }
  }
};

export default defineLogicFunction({
  universalIdentifier: '710745f0-f35a-4e42-8dc4-9dbbfbe778a0',
  name: 'on-opportunity-manual-amount-changed',
  description:
    'Sets the deal amount back to the line items total when the manual amount is switched off.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.updated',
    updatedFields: ['isAmountManual'],
    batchMode: true,
  },
  handler,
});
