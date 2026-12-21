import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createMetadataClient } from './metadata-client';
import { createRecordClient } from './record-client';
import {
  checkStageRequirements,
  isForwardMove,
  loadStageRequirementContext,
  type StageRequirementContext,
} from './stage-requirements';

type DealSnapshot = {
  id?: string | null;
  name?: string | null;
  stage?: string | null;
  ownerId?: string | null;
};

export const MISSING_FIELDS_TASK_TITLE = 'Pflichtfelder fehlen';

const getStageLabel = (
  context: StageRequirementContext,
  stage: string,
): string =>
  context.stageOptions.find((option) => option.value === stage)?.label ?? stage;

export const enforceStageRequirements = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<DealSnapshot>>,
): Promise<void> => {
  const client = createRecordClient();
  let context: StageRequirementContext | undefined;

  for (const event of batch.events) {
    const { properties } = event;
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after?.id || !after.stage || !before?.stage || before.stage === after.stage) {
      continue;
    }

    context ??= await loadStageRequirementContext(client, createMetadataClient());

    if (
      context.rules.length === 0 ||
      !isForwardMove(before.stage, after.stage, context.stageOptions)
    ) {
      continue;
    }

    const missing = await checkStageRequirements(client, context, after.id, after.stage);

    if (missing.length === 0) {
      continue;
    }

    await client.mutation({
      updateOpportunity: {
        __args: { id: after.id, data: { stage: before.stage } },
        id: true,
      },
    });

    const task = await client.mutation({
      createTask: {
        __args: {
          data: {
            title: `${MISSING_FIELDS_TASK_TITLE} für ${getStageLabel(context, after.stage)}: ${missing.join(', ')}`,
            status: 'TODO',
            dueAt: new Date().toISOString(),
            assigneeId: after.ownerId ?? null,
          },
        },
        id: true,
      },
    });
    const taskId = (task.createTask as { id?: string } | undefined)?.id;

    if (taskId) {
      await client.mutation({
        createTaskTarget: {
          __args: { data: { taskId, targetOpportunityId: after.id } },
          id: true,
        },
      });
    }
  }
};
