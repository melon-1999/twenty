import { type RecordClient } from './record-client';

const DONE_STATUS = 'DONE';
const PAGE_SIZE = 200;
const MAX_PAGES = 10;

export type TaskTargetNode = {
  targetOpportunityId?: string | null;
  task?: { status?: string | null; dueAt?: string | null } | null;
};

type Connection<TNode> =
  | {
      edges?: { node: TNode }[];
      pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
    }
  | null
  | undefined;

// A task without a due date does not count: the point is to know when the
// deal is touched next.
export const computeNextActivityAt = (
  taskTargets: TaskTargetNode[],
): string | null => {
  const dueDates = taskTargets.flatMap(({ task }) =>
    task && task.status !== DONE_STATUS && task.dueAt ? [task.dueAt] : [],
  );

  return dueDates.length === 0
    ? null
    : dueDates.reduce((earliest, dueAt) =>
        new Date(dueAt) < new Date(earliest) ? dueAt : earliest,
      );
};

export const isSameInstant = (
  left: string | null | undefined,
  right: string | null | undefined,
): boolean =>
  (left ? new Date(left).getTime() : null) ===
  (right ? new Date(right).getTime() : null);

export const fetchAllPages = async <TNode,>(
  client: RecordClient,
  objectNamePlural: string,
  filter: Record<string, unknown>,
  node: Record<string, unknown>,
): Promise<TNode[]> => {
  const records: TNode[] = [];
  let after: string | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
    const result = await client.query({
      [objectNamePlural]: {
        __args: { filter, first: PAGE_SIZE, ...(after ? { after } : {}) },
        edges: { node },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    });
    const connection = result[objectNamePlural] as Connection<TNode>;

    records.push(...(connection?.edges ?? []).map((edge) => edge.node));

    if (!connection?.pageInfo?.hasNextPage || !connection.pageInfo.endCursor) {
      break;
    }

    after = connection.pageInfo.endCursor;
  }

  return records;
};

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
  );
  const nextActivityAt = computeNextActivityAt(taskTargets);
  const current = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      nextActivityAt: true,
    },
  });
  const opportunity = current.opportunity as
    | { id?: string; nextActivityAt?: string | null }
    | null
    | undefined;

  if (!opportunity?.id || isSameInstant(opportunity.nextActivityAt, nextActivityAt)) {
    return;
  }

  await client.mutation({
    updateOpportunity: {
      __args: { id: opportunityId, data: { nextActivityAt } },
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
