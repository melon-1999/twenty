import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { type PipelineSnapshot } from '../utils/pipeline-stages';
import { setupPipeline } from '../utils/setup-pipeline';

// Two pipelines saved at the same moment both rewrite the stage options and
// one of them loses; a second run reads the options again.
const setupPipelineWithRetry = async (
  pipeline: PipelineSnapshot,
  isDeleted: boolean,
): Promise<void> => {
  try {
    await setupPipeline(pipeline, isDeleted);
  } catch {
    await setupPipeline(pipeline, isDeleted);
  }
};

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<PipelineSnapshot>>,
): Promise<void> => {
  for (const event of batch.events) {
    const { properties } = event;
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after) {
      if (before) {
        await setupPipelineWithRetry(
          { ...before, id: before.id ?? event.recordId },
          true,
        );
      }

      continue;
    }

    // The setup writes key and board back to the pipeline; reacting to
    // that update would run it a second time.
    const isOwnUpdate =
      before !== undefined &&
      before.name === after.name &&
      before.stages === after.stages;

    if (!isOwnUpdate) {
      await setupPipelineWithRetry(
        { ...after, id: after.id ?? event.recordId },
        false,
      );
    }
  }
};

export default defineLogicFunction({
  universalIdentifier: 'db5afc25-fd45-441c-8d94-f86bfabe65c3',
  name: 'on-pipeline-changed',
  description:
    'Creates the stages and the board of a pipeline and keeps the columns of the other boards apart.',
  timeoutSeconds: 120,
  databaseEventTriggerSettings: {
    eventName: 'pipeline.*',
    batchMode: true,
  },
  handler,
});
