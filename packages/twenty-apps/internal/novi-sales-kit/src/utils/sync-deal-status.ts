import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { computeActivityStatus } from './activity-status';
import {
  createMissingFieldsTask,
  createStageMoveChecker,
  fetchCurrentDealState,
  type StageMoveChecker,
  updateDealIfUnchanged,
} from './enforce-stage-requirements';
import { fetchPipelines } from './fetch-pipelines';
import { isSameInstant } from './next-activity';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import {
  buildPipelineStages,
  getPipelineKeyOfStage,
  isPipelineStage,
  type PipelineSnapshot,
} from './pipeline-stages';
import {
  createApplicationRecordClient,
  createRecordClient,
  type RecordClient,
} from './record-client';

type DealSnapshot = {
  id?: string | null;
  stage?: string | null;
  dealStatus?: string | null;
  pipelineId?: string | null;
  nextActivityAt?: string | null;
  activityStatus?: string | null;
  stageChangedAt?: string | null;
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

const isSameValue = (
  left: string | null | undefined,
  right: string | null | undefined,
): boolean => (left ?? null) === (right ?? null);

// A move back for missing fields brings its own date along, which has to stay.
const needsStageChangedAt = (
  before: DealSnapshot | undefined,
  after: DealSnapshot,
): boolean =>
  before === undefined ||
  (before.stage !== after.stage &&
    isSameInstant(before.stageChangedAt, after.stageChangedAt));

type SyncContext = {
  client: RecordClient;
  applicationClient: RecordClient;
  pipelines: PipelineSnapshot[];
  checker: StageMoveChecker;
};

// Returns false when the deal changed while it was being worked on.
const syncOneDeal = async (
  { client, applicationClient, pipelines, checker }: SyncContext,
  opportunityId: string,
  before: DealSnapshot | undefined,
  after: DealSnapshot,
): Promise<boolean> => {
  const deal = await fetchCurrentDealState(applicationClient, opportunityId);

  // A later stage change, such as a move back for missing fields, has an
  // event of its own.
  if (!deal || !isSameValue(deal.stage, after.stage)) {
    return true;
  }

  const isEventCurrent =
    isSameValue(deal.dealStatus, after.dealStatus) &&
    isSameValue(deal.pipelineId, after.pipelineId);
  const pipelineFix = isEventCurrent
    ? computePipelineFix(before, deal, pipelines)
    : undefined;
  let statusFix = isEventCurrent
    ? computeDealStatusFix(before, { ...deal, ...pipelineFix })
    : undefined;
  let missingFields: string[] = [];

  if (statusFix?.stage) {
    missingFields = await checker.findMissingFields(
      deal.id,
      deal.stage,
      statusFix.stage,
    );

    if (missingFields.length > 0) {
      statusFix = { dealStatus: before?.dealStatus ?? DEAL_STATUS.OPEN };
    }
  }

  const activityStatus = computeActivityStatus(
    statusFix?.dealStatus ?? deal.dealStatus,
    deal.nextActivityAt,
    new Date(),
  );
  const data: Record<string, string | null> = {
    ...pipelineFix,
    ...statusFix,
    ...(needsStageChangedAt(before, after)
      ? { stageChangedAt: new Date().toISOString() }
      : {}),
    ...(isSameValue(deal.activityStatus, activityStatus)
      ? {}
      : { activityStatus }),
  };

  if (Object.keys(data).length === 0) {
    return true;
  }

  const isUpdated = await updateDealIfUnchanged(
    client,
    deal.id,
    {
      stage: deal.stage,
      dealStatus: deal.dealStatus,
      pipelineId: deal.pipelineId,
    },
    data,
  );

  if (isUpdated && missingFields.length > 0) {
    await createMissingFieldsTask(
      client,
      deal,
      checker.getStageLabel(WON_STAGE),
      missingFields,
    );
  }

  return isUpdated;
};

const MAX_SYNC_ATTEMPTS = 3;

export const syncDealStatus = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<DealSnapshot>>,
): Promise<void> => {
  const applicationClient = createApplicationRecordClient();
  const context: SyncContext = {
    client: createRecordClient(),
    applicationClient,
    pipelines: await fetchPipelines(applicationClient),
    checker: createStageMoveChecker(applicationClient),
  };

  for (const event of batch.events) {
    const { properties } = event;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after) {
      continue;
    }

    const before = 'before' in properties ? properties.before : undefined;

    for (let attempt = 0; attempt < MAX_SYNC_ATTEMPTS; attempt++) {
      if (await syncOneDeal(context, event.recordId, before, after)) {
        break;
      }
    }
  }
};
