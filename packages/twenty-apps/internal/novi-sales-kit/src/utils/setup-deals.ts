import { backfillDealDates } from './backfill-deal-dates';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import { createMetadataClient, fetchMetadataObjects } from './metadata-client';
import { createRecordClient } from './record-client';
import { setupDealLabels } from './setup-deal-labels';
import { setupOpportunityStages } from './setup-opportunity-stages';

const BATCH_SIZE = 200;

type OpportunitiesQueryResult = {
  opportunities?: { edges?: { node: { id: string } }[] } | null;
};

// Deals won before the kit was installed never fire the change events.
const markWonDeals = async (): Promise<void> => {
  const client = createRecordClient();
  const result = (await client.query({
    opportunities: {
      __args: {
        filter: {
          and: [
            { stage: { eq: WON_STAGE } },
            { dealStatus: { eq: DEAL_STATUS.OPEN } },
          ],
        },
        first: BATCH_SIZE,
      },
      edges: { node: { id: true } },
    },
  })) as OpportunitiesQueryResult;

  for (const edge of result.opportunities?.edges ?? []) {
    await client.mutation({
      updateOpportunity: {
        __args: { id: edge.node.id, data: { dealStatus: DEAL_STATUS.WON } },
        id: true,
      },
    });
  }
};

export const setupDeals = async (): Promise<void> => {
  const client = createMetadataClient();
  const objects = await fetchMetadataObjects(client);

  await setupOpportunityStages(client, objects);
  await setupDealLabels(client, objects);
  await markWonDeals();
  await backfillDealDates(createRecordClient());
};
