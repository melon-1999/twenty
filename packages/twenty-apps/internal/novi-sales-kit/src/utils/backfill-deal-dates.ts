import { computeActivityStatus } from './activity-status';
import {
  computeNextActivityAt,
  fetchAllPages,
  fetchAllPagesWithMeta,
  isSameInstant,
  type TaskTargetNode,
} from './next-activity';
import { type RecordClient } from './record-client';

type OpportunityNode = {
  id: string;
  updatedAt?: string | null;
  stageChangedAt?: string | null;
  nextActivityAt?: string | null;
  dealStatus?: string | null;
  activityStatus?: string | null;
};

const DEAL_BATCH_SIZE = 50;

const fetchTaskTargetsByOpportunityId = async (
  client: RecordClient,
  opportunityIds: string[],
): Promise<Map<string, TaskTargetNode[]> | undefined> => {
  const { items, truncated } = await fetchAllPagesWithMeta<TaskTargetNode>(
    client,
    'taskTargets',
    { targetOpportunityId: { in: opportunityIds } },
    { targetOpportunityId: true, task: { status: true, dueAt: true } },
  );

  if (truncated) {
    return undefined;
  }

  const taskTargetsByOpportunityId = new Map<string, TaskTargetNode[]>();

  for (const taskTarget of items) {
    const opportunityId = taskTarget.targetOpportunityId ?? '';

    taskTargetsByOpportunityId.set(opportunityId, [
      ...(taskTargetsByOpportunityId.get(opportunityId) ?? []),
      taskTarget,
    ]);
  }

  return taskTargetsByOpportunityId;
};

const computeDealUpdate = (
  opportunity: OpportunityNode,
  taskTargets: TaskTargetNode[],
  now: Date,
): Record<string, string | null> => {
  const nextActivityAt = computeNextActivityAt(taskTargets);
  const activityStatus = computeActivityStatus(
    opportunity.dealStatus,
    nextActivityAt,
    now,
  );
  const data: Record<string, string | null> = {};

  if (!isSameInstant(opportunity.nextActivityAt, nextActivityAt)) {
    data.nextActivityAt = nextActivityAt;
  }

  if ((opportunity.activityStatus ?? null) !== activityStatus) {
    data.activityStatus = activityStatus;
  }

  // The real date is unknown, the last change is the closest guess.
  if (!opportunity.stageChangedAt && opportunity.updatedAt) {
    data.stageChangedAt = opportunity.updatedAt;
  }

  return data;
};

// Covers deals and tasks that existed before the kit was installed and any
// change event that got lost.
export const backfillDealDates = async (
  client: RecordClient,
): Promise<void> => {
  const now = new Date();
  const opportunities = await fetchAllPages<OpportunityNode>(
    client,
    'opportunities',
    {},
    {
      id: true,
      updatedAt: true,
      stageChangedAt: true,
      nextActivityAt: true,
      dealStatus: true,
      activityStatus: true,
    },
  );

  for (let start = 0; start < opportunities.length; start += DEAL_BATCH_SIZE) {
    const batch = opportunities.slice(start, start + DEAL_BATCH_SIZE);
    const taskTargetsByOpportunityId = await fetchTaskTargetsByOpportunityId(
      client,
      batch.map((opportunity) => opportunity.id),
    );

    // A missing task would look like a deal without a next activity.
    if (!taskTargetsByOpportunityId) {
      continue;
    }

    for (const opportunity of batch) {
      const data = computeDealUpdate(
        opportunity,
        taskTargetsByOpportunityId.get(opportunity.id) ?? [],
        now,
      );

      if (Object.keys(data).length > 0) {
        await client.mutation({
          updateOpportunity: {
            __args: { id: opportunity.id, data },
            id: true,
          },
        });
      }
    }
  }
};
