import { backfillDealDates } from './backfill-deal-dates';
import { fetchPipelines } from './fetch-pipelines';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import { type StageOption } from './build-stage-options';
import {
  createMetadataClient,
  fetchMetadataObjects,
  type MetadataClient,
} from './metadata-client';
import { buildPipelineKey, getPipelineKeyOfStage } from './pipeline-stages';
import { createRecordClient } from './record-client';
import { seedTemplates } from './seed-templates';
import { setupDealLabels } from './setup-deal-labels';
import { setupOpportunityStages } from './setup-opportunity-stages';
import { setupPipeline } from './setup-pipeline';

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

// A delete that failed halfway leaves the stages of its pipeline behind.
const removeOrphanStages = async (client: MetadataClient): Promise<void> => {
  const stageField = (await fetchMetadataObjects(client))
    .find((object) => object.nameSingular === 'opportunity')
    ?.fieldsList?.find((field) => field.name === 'stage');
  const options = Array.isArray(stageField?.options)
    ? (stageField.options as StageOption[])
    : [];
  // Read after the stages, so a pipeline that just got its key or was added
  // meanwhile does not count as deleted.
  const pipelineKeys = new Set(
    (await fetchPipelines(createRecordClient())).map(
      (pipeline) => pipeline.key || buildPipelineKey(pipeline.id ?? ''),
    ),
  );
  const orphanKeys = new Set(
    options
      .map((option) => getPipelineKeyOfStage(option.value))
      .filter((key) => key !== undefined && !pipelineKeys.has(key)),
  );

  for (const key of orphanKeys) {
    await setupPipeline({ id: key, key }, true);
  }
};

export const setupDeals = async (): Promise<void> => {
  const client = createMetadataClient();
  const objects = await fetchMetadataObjects(client);

  await setupOpportunityStages(client, objects);
  await setupDealLabels(client, objects);
  await markWonDeals();

  for (const pipeline of await fetchPipelines(createRecordClient())) {
    await setupPipeline(pipeline, false);
  }

  await removeOrphanStages(client);
  await seedTemplates(createRecordClient());
  // Last, because it grows with the number of deals and may hit the timeout.
  await backfillDealDates(createRecordClient());
};
