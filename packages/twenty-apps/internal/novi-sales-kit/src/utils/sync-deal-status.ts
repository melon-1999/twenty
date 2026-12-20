import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { computeActivityStatus } from './activity-status';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import { createRecordClient } from './record-client';

type DealSnapshot = {
  id?: string | null;
  stage?: string | null;
  dealStatus?: string | null;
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

export const syncDealStatus = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<DealSnapshot>>,
): Promise<void> => {
  const client = createRecordClient();

  for (const event of batch.events) {
    const { properties } = event;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after) {
      continue;
    }

    const before = 'before' in properties ? properties.before : undefined;
    const statusFix = computeDealStatusFix(before, after);
    const activityStatus = computeActivityStatus(
      statusFix?.dealStatus ?? after.dealStatus,
      after.nextActivityAt,
      new Date(),
    );
    const data: Record<string, string | null> = {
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
