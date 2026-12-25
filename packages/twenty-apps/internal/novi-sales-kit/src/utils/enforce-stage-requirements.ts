import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createMetadataClient } from './metadata-client';
import { DEAL_STATUS } from './opportunity-stages';
import {
  createApplicationRecordClient,
  createRecordClient,
  type RecordClient,
} from './record-client';
import {
  checkStageRequirements,
  isForwardMove,
  loadStageRequirementContext,
  type StageRequirementContext,
} from './stage-requirements';

type DealSnapshot = {
  id?: string | null;
  stage?: string | null;
  dealStatus?: string | null;
  stageChangedAt?: string | null;
  createdAt?: string | null;
};

export type CurrentDealState = {
  id: string;
  stage: string | null;
  dealStatus: string | null;
  pipelineId: string | null;
  ownerId: string | null;
  nextActivityAt: string | null;
  activityStatus: string | null;
};

export const MISSING_FIELDS_TASK_TITLE = 'Pflichtfelder fehlen';

const getStageLabel = (
  context: StageRequirementContext,
  stage: string,
): string =>
  context.stageOptions.find((option) => option.value === stage)?.label ?? stage;

export const fetchCurrentDealState = async (
  client: RecordClient,
  opportunityId: string,
): Promise<CurrentDealState | undefined> => {
  const result = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      stage: true,
      dealStatus: true,
      pipelineId: true,
      ownerId: true,
      nextActivityAt: true,
      activityStatus: true,
    },
  });

  return (
    (result.opportunity as CurrentDealState | null | undefined) ?? undefined
  );
};

// The filter is part of the write, so a change made since the deal was read
// wins and is left to the event it raised itself.
export const updateDealIfUnchanged = async (
  client: RecordClient,
  opportunityId: string,
  expected: Partial<
    Pick<CurrentDealState, 'stage' | 'dealStatus' | 'pipelineId'>
  >,
  data: Record<string, string | null>,
): Promise<boolean> => {
  const result = await client.mutation({
    updateOpportunities: {
      __args: {
        filter: {
          and: [
            { id: { eq: opportunityId } },
            ...Object.entries(expected).map(([field, value]) => ({
              [field]: value ? { eq: value } : { is: 'NULL' },
            })),
          ],
        },
        data,
      },
      id: true,
    },
  });

  return (
    ((result.updateOpportunities as { id: string }[] | undefined) ?? [])
      .length > 0
  );
};

export type StageMoveChecker = {
  findMissingFields: (
    opportunityId: string,
    fromStage: string | null | undefined,
    toStage: string,
  ) => Promise<string[]>;
  getStageLabel: (stage: string) => string;
};

// Loads the rules once, and only when a move has to be checked. A deal
// without an earlier stage was not moved, so nothing is asked of it.
export const createStageMoveChecker = (
  client: RecordClient,
): StageMoveChecker => {
  let context: StageRequirementContext | undefined;

  return {
    findMissingFields: async (opportunityId, fromStage, toStage) => {
      if (!fromStage || fromStage === toStage) {
        return [];
      }

      context ??= await loadStageRequirementContext(
        client,
        createMetadataClient(),
      );

      return context.rules.length > 0 &&
        isForwardMove(fromStage, toStage, context.stageOptions)
        ? checkStageRequirements(client, context, opportunityId, toStage)
        : [];
    },
    getStageLabel: (stage) => (context ? getStageLabel(context, stage) : stage),
  };
};

export const createMissingFieldsTask = async (
  client: RecordClient,
  deal: Pick<CurrentDealState, 'id' | 'ownerId'>,
  stageLabel: string,
  missingFields: string[],
): Promise<void> => {
  const task = await client.mutation({
    createTask: {
      __args: {
        data: {
          title: `${MISSING_FIELDS_TASK_TITLE} für ${stageLabel}: ${missingFields.join(', ')}`,
          status: 'TODO',
          dueAt: new Date().toISOString(),
          assigneeId: deal.ownerId,
        },
      },
      id: true,
    },
  });
  const taskId = (task.createTask as { id?: string } | undefined)?.id;

  if (taskId) {
    await client.mutation({
      createTaskTarget: {
        __args: { data: { taskId, targetOpportunityId: deal.id } },
        id: true,
      },
    });
  }
};

// The move back raises an event of its own. A date that differs from the one
// before tells syncDealStatus that the deal never really left its stage.
const restoreStageChangedAt = (
  before: DealSnapshot,
): { stageChangedAt?: string } => {
  const enteredStageAt = before.stageChangedAt ?? before.createdAt;

  return enteredStageAt
    ? {
        stageChangedAt: new Date(
          new Date(enteredStageAt).getTime() + 1,
        ).toISOString(),
      }
    : {};
};

type EnforcementContext = {
  client: RecordClient;
  applicationClient: RecordClient;
  checker: StageMoveChecker;
};

const enforceOneMove = async (
  { client, applicationClient, checker }: EnforcementContext,
  { recordId, properties }: ObjectRecordEvent<DealSnapshot>,
): Promise<void> => {
  const before = 'before' in properties ? properties.before : undefined;
  const after = 'after' in properties ? properties.after : undefined;

  if (!after?.stage || !before?.stage) {
    return;
  }

  const missingFields = await checker.findMissingFields(
    recordId,
    before.stage,
    after.stage,
  );

  if (missingFields.length === 0) {
    return;
  }

  const deal = await fetchCurrentDealState(applicationClient, recordId);

  if (!deal || deal.stage !== after.stage) {
    return;
  }

  const wasWonByThisMove =
    deal.dealStatus === DEAL_STATUS.WON &&
    before.dealStatus !== DEAL_STATUS.WON;
  const isMovedBack = await updateDealIfUnchanged(
    client,
    deal.id,
    { stage: deal.stage, dealStatus: deal.dealStatus },
    {
      stage: before.stage,
      ...restoreStageChangedAt(before),
      ...(wasWonByThisMove
        ? { dealStatus: before.dealStatus ?? DEAL_STATUS.OPEN }
        : {}),
    },
  );

  if (isMovedBack) {
    await createMissingFieldsTask(
      client,
      deal,
      checker.getStageLabel(after.stage),
      missingFields,
    );
  }
};

// One failing deal must not keep the others in the batch from being checked.
// The first error is thrown at the end so the batch still counts as failed.
export const enforceStageRequirements = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<DealSnapshot>>,
): Promise<void> => {
  const applicationClient = createApplicationRecordClient();
  const context: EnforcementContext = {
    client: createRecordClient(),
    applicationClient,
    checker: createStageMoveChecker(applicationClient),
  };
  const errors: unknown[] = [];

  for (const event of batch.events) {
    try {
      await enforceOneMove(context, event);
    } catch (error) {
      console.error(
        `Stage requirements of deal ${event.recordId} could not be enforced`,
        error,
      );
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw errors[0];
  }
};
