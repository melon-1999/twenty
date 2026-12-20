import { computeActivityStatus } from './activity-status';
import {
  computeNextActivityAt,
  fetchAllPages,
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

// Covers deals and tasks that existed before the kit was installed and any
// change event that got lost.
export const backfillDealDates = async (
  client: RecordClient,
): Promise<void> => {
  const taskTargets = await fetchAllPages<TaskTargetNode>(
    client,
    'taskTargets',
    { targetOpportunityId: { is: 'NOT_NULL' } },
    { targetOpportunityId: true, task: { status: true, dueAt: true } },
  );
  const now = new Date();
  const taskTargetsByOpportunityId = new Map<string, TaskTargetNode[]>();

  for (const taskTarget of taskTargets) {
    const opportunityId = taskTarget.targetOpportunityId ?? '';

    taskTargetsByOpportunityId.set(opportunityId, [
      ...(taskTargetsByOpportunityId.get(opportunityId) ?? []),
      taskTarget,
    ]);
  }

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

  for (const opportunity of opportunities) {
    const nextActivityAt = computeNextActivityAt(
      taskTargetsByOpportunityId.get(opportunity.id) ?? [],
    );
    const data: Record<string, string | null> = {};

    const activityStatus = computeActivityStatus(
      opportunity.dealStatus,
      nextActivityAt,
      now,
    );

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

    if (Object.keys(data).length > 0) {
      await client.mutation({
        updateOpportunity: {
          __args: { id: opportunity.id, data },
          id: true,
        },
      });
    }
  }
};
