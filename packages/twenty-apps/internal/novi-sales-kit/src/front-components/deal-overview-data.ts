import { findNextActivity, type TaskTargetNode } from '../utils/next-activity';
import { fetchPipelines } from '../utils/fetch-pipelines';
import { DEAL_STATUS, WON_STAGE } from '../utils/opportunity-stages';
import {
  buildPipelineStages,
  getPipelineKeyOfStage,
  isPipelineStage,
  type PipelineStage,
} from '../utils/pipeline-stages';
import { createMetadataClient } from '../utils/metadata-client';
import { fetchPinnedNotes, type PinnedNote } from '../utils/pinned-notes';
import { createRecordClient } from '../utils/record-client';
import {
  checkStageRequirements,
  findEmptyImportantFields,
  isForwardMove,
  loadStageRequirementContext,
} from '../utils/stage-requirements';

export type DealOverview = {
  id: string;
  stage: string | null;
  dealStatus: string | null;
  lostReason: string | null;
  stageChangedAt: string | null;
  ownerId: string | null;
  nextActivityAt: string | null;
  nextActivityType: string | null;
  nextActivityTaskId: string | null;
  nextActivityTitle: string | null;
  nextActivityMissingFields: string | null;
  pipelineStages: PipelineStage[] | null;
  emptyImportantFields: string[];
  followerNames: string[];
  pinnedNotes: PinnedNote[];
};

type StoredDeal = Omit<
  DealOverview,
  | 'nextActivityAt'
  | 'nextActivityType'
  | 'nextActivityTaskId'
  | 'nextActivityTitle'
  | 'nextActivityMissingFields'
  | 'pipelineStages'
  | 'emptyImportantFields'
  | 'followerNames'
  | 'pinnedNotes'
>;

const fetchPipelineStages = async (
  stage: string | null,
): Promise<PipelineStage[] | null> => {
  const key = getPipelineKeyOfStage(stage);

  if (key === undefined) {
    return null;
  }

  const pipeline = (await fetchPipelines(createRecordClient())).find(
    (candidate) => candidate.key === key,
  );

  return pipeline ? buildPipelineStages(pipeline, key) : null;
};

const fetchEmptyImportantFields = async (
  deal: StoredDeal,
): Promise<string[]> => {
  if (deal.dealStatus !== DEAL_STATUS.OPEN) {
    return [];
  }

  const client = createRecordClient();
  const context = await loadStageRequirementContext(
    client,
    createMetadataClient(),
  );

  return findEmptyImportantFields(client, context, deal.id, deal.stage);
};

const REOPENED_STAGE = 'PROPOSAL';

export const fetchDealOverview = async (
  opportunityId: string,
): Promise<DealOverview | undefined> => {
  const client = createRecordClient();
  const result = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      stage: true,
      dealStatus: true,
      lostReason: true,
      stageChangedAt: true,
      ownerId: true,
    },
    dealFollowers: {
      __args: { filter: { opportunityId: { eq: opportunityId } }, first: 50 },
      edges: { node: { name: true } },
    },
    taskTargets: {
      __args: {
        filter: { targetOpportunityId: { eq: opportunityId } },
        first: 200,
      },
      edges: {
        node: {
          task: {
            id: true,
            title: true,
            status: true,
            dueAt: true,
            activityType: true,
            missingFields: true,
          },
        },
      },
    },
  });
  const opportunity = result.opportunity as StoredDeal | null | undefined;
  const taskTargets = (
    result.taskTargets as { edges?: { node: TaskTargetNode }[] } | undefined
  )?.edges;

  // Read from the tasks so the widget is right before the stored field is.
  const nextActivity = findNextActivity(
    (taskTargets ?? []).map((edge) => edge.node),
  );

  return opportunity
    ? {
        ...opportunity,
        nextActivityAt: nextActivity?.dueAt ?? null,
        nextActivityType: nextActivity?.activityType ?? null,
        nextActivityTaskId: nextActivity?.taskId ?? null,
        nextActivityTitle: nextActivity?.title ?? null,
        nextActivityMissingFields:
          (taskTargets ?? []).find(
            (edge) => edge.node.task?.id === nextActivity?.taskId,
          )?.node.task?.missingFields || null,
        pipelineStages: await fetchPipelineStages(opportunity.stage),
        emptyImportantFields: await fetchEmptyImportantFields(opportunity),
        pinnedNotes: await fetchPinnedNotes(client, opportunity.id),
        followerNames: (
          (
            result.dealFollowers as
              { edges?: { node: { name?: string | null } }[] } | undefined
          )?.edges ?? []
        ).flatMap(({ node }) => (node.name ? [node.name] : [])),
      }
    : undefined;
};

const updateDeal = async (
  opportunityId: string,
  data: Record<string, string | null>,
): Promise<void> => {
  await createRecordClient().mutation({
    updateOpportunity: { __args: { id: opportunityId, data }, id: true },
  });
};

// Checked here as well as on the server so the user is told before the move
// instead of seeing the deal jump back.
const findMissingFieldsFor = async (
  deal: DealOverview,
  stage: string,
): Promise<string[]> => {
  const client = createRecordClient();
  const context = await loadStageRequirementContext(
    client,
    createMetadataClient(),
  );

  return context.rules.length > 0 &&
    isForwardMove(deal.stage, stage, context.stageOptions)
    ? checkStageRequirements(client, context, deal.id, stage)
    : [];
};

// Returns the fields that still have to be filled; the deal stays put then.
export const moveDealToStage = async (
  deal: DealOverview,
  stage: string,
): Promise<string[]> => {
  const missing = await findMissingFieldsFor(deal, stage);

  if (missing.length === 0) {
    await updateDeal(deal.id, {
      stage,
      ...(stage === WON_STAGE
        ? { dealStatus: DEAL_STATUS.WON }
        : deal.dealStatus === DEAL_STATUS.WON
          ? { dealStatus: DEAL_STATUS.OPEN }
          : {}),
    });
  }

  return missing;
};

// Only the standard pipeline has a won stage.
export const markDealWon = async (deal: DealOverview): Promise<string[]> => {
  const missing = isPipelineStage(deal.stage)
    ? []
    : await findMissingFieldsFor(deal, WON_STAGE);

  if (missing.length === 0) {
    await updateDeal(deal.id, {
      dealStatus: DEAL_STATUS.WON,
      ...(isPipelineStage(deal.stage) ? {} : { stage: WON_STAGE }),
    });
  }

  return missing;
};

export const markDealLost = (
  deal: DealOverview,
  lostReason: string,
): Promise<void> =>
  updateDeal(deal.id, { dealStatus: DEAL_STATUS.LOST, lostReason });

// A reopened won deal has to leave the won stage, or the stage would mark
// it as won again.
export const reopenDeal = (deal: DealOverview): Promise<void> =>
  updateDeal(deal.id, {
    dealStatus: DEAL_STATUS.OPEN,
    lostReason: null,
    ...(deal.stage === WON_STAGE ? { stage: REOPENED_STAGE } : {}),
  });

export const addDealTask = async (
  deal: DealOverview,
  title: string,
  dueDate: string,
  activityType: string,
  priority: string,
): Promise<void> => {
  const client = createRecordClient();
  const created = await client.mutation({
    createTask: {
      __args: {
        data: {
          title,
          dueAt: new Date(`${dueDate}T09:00:00`).toISOString(),
          status: 'TODO',
          activityType,
          priority,
          assigneeId: deal.ownerId,
        },
      },
      id: true,
    },
  });
  const taskId = (created.createTask as { id?: string } | undefined)?.id;

  if (taskId) {
    await client.mutation({
      createTaskTarget: {
        __args: { data: { taskId, targetOpportunityId: deal.id } },
        id: true,
      },
    });
  }
};

export const completeTask = async (
  taskId: string,
  outcome: string | null,
): Promise<void> => {
  await createRecordClient().mutation({
    updateTask: {
      __args: { id: taskId, data: { status: 'DONE', outcome } },
      id: true,
    },
  });
};
