import { defineLogicFunction } from 'twenty-sdk/define';
import { fetchAllPages } from '../utils/next-activity';
import { createRecordClient } from '../utils/record-client';
import {
  type OpportunitySnapshot,
  syncOneOpportunityForecast,
} from '../utils/sync-opportunity-forecast';

const TIMEOUT_SECONDS = 120;
const MAX_RUN_MS = (TIMEOUT_SECONDS - 30) * 1000;

// Opportunities that existed before the kit was installed never fire the
// change events, so they would stay out of the forecast until someone edits
// them.
const handler = async (): Promise<void> => {
  const deadline = Date.now() + MAX_RUN_MS;
  const client = createRecordClient();
  const opportunities = await fetchAllPages<OpportunitySnapshot>(
    client,
    'opportunities',
    { probability: { is: 'NULL' } },
    {
      id: true,
      stage: true,
      probability: true,
      amount: { amountMicros: true, currencyCode: true },
      weightedAmount: { amountMicros: true, currencyCode: true },
    },
  );

  for (const [index, opportunity] of opportunities.entries()) {
    if (Date.now() > deadline) {
      console.warn(
        `Forecast backfill stopped early, ${opportunities.length - index} deals wait for the next run`,
      );

      return;
    }

    await syncOneOpportunityForecast(client, opportunity, false);
  }
};

export default defineLogicFunction({
  universalIdentifier: '5c5f7e08-1428-4e8e-8cd9-defa34d293cc',
  name: 'backfill-opportunity-forecast',
  description:
    'Gives opportunities without a win probability the default of their stage.',
  timeoutSeconds: TIMEOUT_SECONDS,
  cronTriggerSettings: { pattern: '50 2 * * *' },
  handler,
});
