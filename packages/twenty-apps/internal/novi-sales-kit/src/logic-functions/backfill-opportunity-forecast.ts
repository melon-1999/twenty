import { defineLogicFunction } from 'twenty-sdk/define';
import { createRecordClient } from '../utils/record-client';
import {
  type OpportunitySnapshot,
  syncOneOpportunityForecast,
} from '../utils/sync-opportunity-forecast';

const BATCH_SIZE = 200;

type OpportunitiesQueryResult = {
  opportunities?: { edges?: { node: OpportunitySnapshot }[] } | null;
};

// Opportunities that existed before the kit was installed never fire the
// change events, so they would stay out of the forecast until someone edits
// them.
const handler = async (): Promise<void> => {
  const client = createRecordClient();
  const result = (await client.query({
    opportunities: {
      __args: { filter: { probability: { is: 'NULL' } }, first: BATCH_SIZE },
      edges: {
        node: {
          id: true,
          stage: true,
          probability: true,
          amount: { amountMicros: true, currencyCode: true },
          weightedAmount: { amountMicros: true, currencyCode: true },
        },
      },
    },
  })) as OpportunitiesQueryResult;

  for (const edge of result.opportunities?.edges ?? []) {
    await syncOneOpportunityForecast(client, edge.node, false);
  }
};

export default defineLogicFunction({
  universalIdentifier: '5c5f7e08-1428-4e8e-8cd9-defa34d293cc',
  name: 'backfill-opportunity-forecast',
  description:
    'Gives opportunities without a win probability the default of their stage.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '30 4 * * *' },
  handler,
});
