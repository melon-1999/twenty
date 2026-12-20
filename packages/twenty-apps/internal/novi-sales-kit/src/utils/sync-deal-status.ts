import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { computeActivityStatus } from './activity-status';
import { fetchPipelines } from './fetch-pipelines';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import {
  buildPipelineStages,
  getPipelineKeyOfStage,
  isPipelineStage,
  type PipelineSnapshot,
} from './pipeline-stages';
import { createRecordClient } from './record-client';

type DealSnapshot = {
  id?: string | null;
  stage?: string | null;
  dealStatus?: string | null;
  pipelineId?: string | null;
  nextActivityAt?: string | null;
  activityStatus?: string | null;
};

// Returns the change that brings stage and status back in line, following
// whichever of the two the user just changed.
export const computeDealStatusFix = (
  before: DealSnapshot | undefined,
  after: DealSnapshot,
): Record<string, string> | undefined => {
  const isWonStage = after.stage === WON_STAGE;
  const isWonStatus = after.dealStatus === DEAL_STATUS.WON;
  const hasStatusChanged =
    before !== undefined && before.dealStatus !== after.dealStatus;

  // A pipeline of its own has no won stage, there the status alone decides.
  if (isPipelineStage(after.stage)) {
    return before?.stage === WON_STAGE && isWonStatus && !hasStatusChanged
      ? { dealStatus: DEAL_STATUS.OPEN }
      : undefined;
  }

  if (isWonStatus && !isWonStage && hasStatusChanged) {
    return { stage: WON_STAGE };
  }

  if (isWonStage && !isWonStatus && !hasStatusChanged) {
    return { dealStatus: DEAL_STATUS.WON };
  }

  if (!isWonStage && isWonStatus) {
    return { dealStatus: DEAL_STATUS.OPEN };
  }

  return undefined;
};

const DEFAULT_FIRST_STAGE = 'NEW';

// Stage and pipeline have to agree. The pipeline leads when the user set it
// without touching the stage, in every other case the stage leads.
export const computePipelineFix = (
  before: DealSnapshot | undefined,
  after: DealSnapshot,
  pipelines: PipelineSnapshot[],
): Record<string, string | null> | undefined => {
  const stageKey = getPipelineKeyOfStage(after.stage);
  const pipelineOfStage = pipelines.find(
    (pipeline) => stageKey !== undefined && pipeline.key === stageKey,
  );
  const pipelineId = after.pipelineId ?? null;
  const hasStageChanged = before !== undefined && before.stage !== after.stage;
  const doesPipelineLead =
    before === undefined
      ? pipelineId !== null
      : (before.pipelineId ?? null) !== pipelineId && !hasStageChanged;

  if ((pipelineOfStage?.id ?? null) === pipelineId) {
    return undefined;
  }

  if (!doesPipelineLead) {
    return { pipelineId: pipelineOfStage?.id ?? null };
  }

  const pipeline = pipelines.find((candidate) => candidate.id === pipelineId);
  const firstStage =
    pipeline && pipeline.key
      ? buildPipelineStages(pipeline, pipeline.key)[0]?.value
      : DEFAULT_FIRST_STAGE;

  return firstStage ? { stage: firstStage } : undefined;
};

export const syncDealStatus = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<DealSnapshot>>,
): Promise<void> => {
  const client = createRecordClient();
  const pipelines = await fetchPipelines(client);

  for (const event of batch.events) {
    const { properties } = event;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after) {
      continue;
    }

    const before = 'before' in properties ? properties.before : undefined;
    const pipelineFix = computePipelineFix(before, after, pipelines);
    const statusFix = computeDealStatusFix(before, {
      ...after,
      ...pipelineFix,
    });
    const activityStatus = computeActivityStatus(
      statusFix?.dealStatus ?? after.dealStatus,
      after.nextActivityAt,
      new Date(),
    );
    const data: Record<string, string | null> = {
      ...pipelineFix,
      ...statusFix,
      ...(before === undefined || before.stage !== after.stage
        ? { stageChangedAt: new Date().toISOString() }
        : {}),
      ...((after.activityStatus ?? null) !== activityStatus
        ? { activityStatus }
        : {}),
    };

    if (Object.keys(data).length > 0) {
      await client.mutation({
        updateOpportunity: {
          __args: { id: after.id ?? event.recordId, data },
          id: true,
        },
      });
    }
  }
};
