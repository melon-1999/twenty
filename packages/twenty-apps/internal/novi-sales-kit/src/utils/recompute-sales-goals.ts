import { type Money, toMicros } from './money';
import { DEAL_STATUS } from './opportunity-stages';
import { type RecordClient } from './record-client';

const PAGE_SIZE = 200;
const MAX_PAGES = 25;
const MAX_GOALS = 100;

export type SalesGoalSnapshot = {
  id?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  ownerId?: string | null;
  targetAmount?: Money | null;
  achievedAmount?: Money | null;
  progressPercent?: number | null;
};

type WonOpportunitiesPage = {
  opportunities?: {
    edges?: { node: { amount?: Money | null } }[];
    pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
  } | null;
};

type SalesGoalsQueryResult = {
  salesGoals?: { edges?: { node: SalesGoalSnapshot }[] } | null;
};

const SALES_GOAL_SELECTION = {
  id: true,
  startDate: true,
  endDate: true,
  ownerId: true,
  targetAmount: { amountMicros: true, currencyCode: true },
  achievedAmount: { amountMicros: true, currencyCode: true },
  progressPercent: true,
};

const sumWonMicros = async (
  client: RecordClient,
  goal: SalesGoalSnapshot,
): Promise<number> => {
  // The API accepts one operator per field, so each bound is its own condition.
  const filter = {
    and: [
      { dealStatus: { eq: DEAL_STATUS.WON } },
      { closeDate: { gte: `${goal.startDate}T00:00:00.000Z` } },
      { closeDate: { lte: `${goal.endDate}T23:59:59.999Z` } },
      ...(goal.ownerId ? [{ ownerId: { eq: goal.ownerId } }] : []),
    ],
  };

  const currencyCode = goal.targetAmount?.currencyCode;
  let sumMicros = 0;
  let after: string | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
    const result = (await client.query({
      opportunities: {
        __args: { filter, first: PAGE_SIZE, ...(after ? { after } : {}) },
        edges: { node: { amount: { amountMicros: true, currencyCode: true } } },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    })) as WonOpportunitiesPage;

    for (const edge of result.opportunities?.edges ?? []) {
      const amount = edge.node.amount;

      // Summing across currencies would produce a meaningless number.
      if (!currencyCode || amount?.currencyCode === currencyCode) {
        sumMicros += toMicros(amount) ?? 0;
      }
    }

    const pageInfo = result.opportunities?.pageInfo;

    if (!pageInfo?.hasNextPage || !pageInfo.endCursor) {
      break;
    }

    after = pageInfo.endCursor;
  }

  return sumMicros;
};

export const recomputeSalesGoal = async (
  client: RecordClient,
  goal: SalesGoalSnapshot,
): Promise<void> => {
  if (!goal.id || !goal.startDate || !goal.endDate) {
    return;
  }

  const achievedMicros = await sumWonMicros(client, goal);
  const targetMicros = toMicros(goal.targetAmount);
  const progressPercent =
    targetMicros === null || targetMicros <= 0
      ? null
      : Math.round((achievedMicros / targetMicros) * 100);

  if (
    achievedMicros === toMicros(goal.achievedAmount) &&
    progressPercent === (goal.progressPercent ?? null)
  ) {
    return;
  }

  await client.mutation({
    updateSalesGoal: {
      __args: {
        id: goal.id,
        data: {
          achievedAmount: {
            amountMicros: achievedMicros,
            currencyCode: goal.targetAmount?.currencyCode ?? 'EUR',
          },
          progressPercent,
        },
      },
      id: true,
    },
  });
};

export const recomputeSalesGoalById = async (
  client: RecordClient,
  salesGoalId: string,
): Promise<void> => {
  const result = (await client.query({
    salesGoals: {
      __args: { filter: { id: { eq: salesGoalId } }, first: 1 },
      edges: { node: SALES_GOAL_SELECTION },
    },
  })) as SalesGoalsQueryResult;
  const goal = result.salesGoals?.edges?.[0]?.node;

  if (goal) {
    await recomputeSalesGoal(client, goal);
  }
};

export const recomputeAllSalesGoals = async (
  client: RecordClient,
): Promise<void> => {
  const result = (await client.query({
    salesGoals: {
      __args: { first: MAX_GOALS, orderBy: [{ endDate: 'DescNullsLast' }] },
      edges: { node: SALES_GOAL_SELECTION },
    },
  })) as SalesGoalsQueryResult;

  for (const edge of result.salesGoals?.edges ?? []) {
    await recomputeSalesGoal(client, edge.node);
  }
};
