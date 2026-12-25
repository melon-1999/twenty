import { computeActivityStatus } from './activity-status';
import { type RecordClient } from './record-client';

const DONE_STATUS = 'DONE';
const PAGE_SIZE = 200;
// Only a guard against a cursor that never ends, far above any real table.
const MAX_PAGES = 1000;

export type TaskTargetNode = {
  targetOpportunityId?: string | null;
  task?: {
    id?: string | null;
    title?: string | null;
    status?: string | null;
    dueAt?: string | null;
    activityType?: string | null;
    missingFields?: string | null;
  } | null;
};

type Connection<TNode> =
  | {
      edges?: { node: TNode }[];
      pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
    }
  | null
  | undefined;

export type NextActivity = {
  dueAt: string;
  activityType: string | null;
  taskId: string | null;
  title: string | null;
};

// A task without a due date does not count: the point is to know when the
// deal is touched next.
export const findNextActivity = (
  taskTargets: TaskTargetNode[],
): NextActivity | null => {
  const activities = taskTargets.flatMap(({ task }) =>
    task && task.status !== DONE_STATUS && task.dueAt
      ? [
          {
            dueAt: task.dueAt,
            activityType: task.activityType ?? null,
            taskId: task.id ?? null,
            title: task.title ?? null,
          },
        ]
      : [],
  );

  return activities.length === 0
    ? null
    : activities.reduce((earliest, activity) =>
        new Date(activity.dueAt) < new Date(earliest.dueAt)
          ? activity
          : earliest,
      );
};

export const computeNextActivityAt = (
  taskTargets: TaskTargetNode[],
): string | null => findNextActivity(taskTargets)?.dueAt ?? null;

export const isSameInstant = (
  left: string | null | undefined,
  right: string | null | undefined,
): boolean =>
  (left ? new Date(left).getTime() : null) ===
  (right ? new Date(right).getTime() : null);

export type FetchAllPagesOptions = {
  maxPages?: number;
  throwOnTruncate?: boolean;
  orderBy?: Record<string, unknown>[];
};

export type PagedRecords<TNode> = { items: TNode[]; truncated: boolean };

export const fetchAllPagesWithMeta = async <TNode>(
  client: RecordClient,
  objectNamePlural: string,
  filter: Record<string, unknown>,
  node: Record<string, unknown>,
  { maxPages = MAX_PAGES, throwOnTruncate, orderBy }: FetchAllPagesOptions = {},
): Promise<PagedRecords<TNode>> => {
  const items: TNode[] = [];
  let after: string | undefined;

  for (let page = 0; page < maxPages; page++) {
    const result = await client.query({
      [objectNamePlural]: {
        __args: {
          filter,
          first: PAGE_SIZE,
          ...(orderBy ? { orderBy } : {}),
          ...(after ? { after } : {}),
        },
        edges: { node },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    });
    const connection = result[objectNamePlural] as Connection<TNode>;

    items.push(...(connection?.edges ?? []).map((edge) => edge.node));

    if (!connection?.pageInfo?.hasNextPage) {
      return { items, truncated: false };
    }

    if (!connection.pageInfo.endCursor) {
      break;
    }

    after = connection.pageInfo.endCursor;
  }

  const message = `Reading ${objectNamePlural} stopped after ${items.length} records although more exist`;

  if (throwOnTruncate) {
    throw new Error(message);
  }

  console.warn(message);

  return { items, truncated: true };
};

export const fetchAllPages = async <TNode>(
  client: RecordClient,
  objectNamePlural: string,
  filter: Record<string, unknown>,
  node: Record<string, unknown>,
  options?: FetchAllPagesOptions,
): Promise<TNode[]> =>
  (
    await fetchAllPagesWithMeta<TNode>(
      client,
      objectNamePlural,
      filter,
      node,
      options,
    )
  ).items;

const TASK_TARGET_NODE = {
  targetOpportunityId: true,
  task: { status: true, dueAt: true },
};

export const recomputeNextActivity = async (
  client: RecordClient,
  opportunityId: string,
): Promise<void> => {
  const taskTargets = await fetchAllPages<TaskTargetNode>(
    client,
    'taskTargets',
    { targetOpportunityId: { eq: opportunityId } },
    TASK_TARGET_NODE,
    { throwOnTruncate: true },
  );
  const nextActivityAt = computeNextActivityAt(taskTargets);
  const current = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      dealStatus: true,
      nextActivityAt: true,
      activityStatus: true,
    },
  });
  const opportunity = current.opportunity as
    | {
        id?: string;
        dealStatus?: string | null;
        nextActivityAt?: string | null;
        activityStatus?: string | null;
      }
    | null
    | undefined;

  if (!opportunity?.id) {
    return;
  }

  const activityStatus = computeActivityStatus(
    opportunity.dealStatus,
    nextActivityAt,
    new Date(),
  );

  if (
    isSameInstant(opportunity.nextActivityAt, nextActivityAt) &&
    (opportunity.activityStatus ?? null) === activityStatus
  ) {
    return;
  }

  await client.mutation({
    updateOpportunity: {
      __args: { id: opportunityId, data: { nextActivityAt, activityStatus } },
      id: true,
    },
  });
};

export const fetchOpportunityIdsOfTask = async (
  client: RecordClient,
  taskId: string,
): Promise<string[]> => {
  const taskTargets = await fetchAllPages<TaskTargetNode>(
    client,
    'taskTargets',
    { taskId: { eq: taskId } },
    { targetOpportunityId: true },
  );

  return taskTargets.flatMap(({ targetOpportunityId }) =>
    targetOpportunityId ? [targetOpportunityId] : [],
  );
};
