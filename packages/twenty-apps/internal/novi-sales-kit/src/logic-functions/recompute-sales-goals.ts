import { defineLogicFunction } from 'twenty-sdk/define';
import { createRecordClient } from '../utils/record-client';
import { recomputeAllSalesGoals } from '../utils/recompute-sales-goals';

// Catches changes whose events were missed, for example while logic functions
// were switched off.
const handler = async (): Promise<void> => {
  await recomputeAllSalesGoals(createRecordClient());
};

export default defineLogicFunction({
  universalIdentifier: '0ee4af92-266e-410a-85c9-106e5f475459',
  name: 'recompute-sales-goals',
  description: 'Recomputes achieved amount and progress of all sales goals.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '20 4 * * *' },
  handler,
});
