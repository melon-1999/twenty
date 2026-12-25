import { zonedTimeToUtc } from '../booking/zoned-time';
import { isSameMoney } from './is-same-money';
import { type Money, toMicros } from './money';
import { fetchAllPages } from './next-activity';
import { DEAL_STATUS } from './opportunity-stages';
import { type RecordClient } from './record-client';

const GOAL_TIME_ZONE = 'Europe/Berlin';

export type SalesGoalSnapshot = {
  id?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  ownerId?: string | null;
  targetAmount?: Money | null;
  achievedAmount?: Money | null;
  progressPercent?: number | null;
};

export type GoalDeal = {
  closeDate?: string | null;
  ownerId?: string | null;
};

type WonSumQueryResult = {
  opportunities?: { sumAmountAmountMicros?: number | string | null } | null;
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

const startOfDay = (isoDate: string, dayOffset = 0): Date => {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);

  return zonedTimeToUtc(
    { year, month, day: day + dayOffset, hour: 0, minute: 0 },
    GOAL_TIME_ZONE,
  );
};

export const getGoalPeriod = (
  goal: SalesGoalSnapshot,
): { startsAt: Date; endsBefore: Date } | undefined =>
  goal.startDate && goal.endDate
    ? {
        startsAt: startOfDay(goal.startDate),
        endsBefore: startOfDay(goal.endDate, 1),
      }
    : undefined;

export const countsTowardsGoal = (
  goal: SalesGoalSnapshot,
  deal: GoalDeal,
): boolean => {
  const period = getGoalPeriod(goal);

  if (!period || !deal.closeDate) {
    return false;
  }

  const closedAt = new Date(deal.closeDate).getTime();

  return (
    closedAt >= period.startsAt.getTime() &&
    closedAt < period.endsBefore.getTime() &&
    (!goal.ownerId || goal.ownerId === deal.ownerId)
  );
};

const sumWonMicros = async (
  client: RecordClient,
  goal: SalesGoalSnapshot,
  period: { startsAt: Date; endsBefore: Date },
): Promise<number> => {
  const currencyCode = goal.targetAmount?.currencyCode;
  // The API accepts one operator per field, so each bound is its own condition.
  const filter = {
    and: [
      { dealStatus: { eq: DEAL_STATUS.WON } },
      { closeDate: { gte: period.startsAt.toISOString() } },
      { closeDate: { lt: period.endsBefore.toISOString() } },
      ...(goal.ownerId ? [{ ownerId: { eq: goal.ownerId } }] : []),
      // Summing across currencies would produce a meaningless number.
      ...(currencyCode
        ? [{ amount: { currencyCode: { eq: currencyCode } } }]
        : []),
    ],
  };
  const result = (await client.query({
    opportunities: {
      __args: { filter, first: 1 },
      sumAmountAmountMicros: true,
    },
  })) as WonSumQueryResult;

  return Number(result.opportunities?.sumAmountAmountMicros ?? 0);
};

export const recomputeSalesGoal = async (
  client: RecordClient,
  goal: SalesGoalSnapshot,
): Promise<void> => {
  const period = getGoalPeriod(goal);

  if (!goal.id || !period) {
    return;
  }

  const achievedAmount = {
    amountMicros: await sumWonMicros(client, goal, period),
    currencyCode: goal.targetAmount?.currencyCode || 'EUR',
  };
  const targetMicros = toMicros(goal.targetAmount);
  const progressPercent =
    targetMicros === null || targetMicros <= 0
      ? null
      : Math.round((achievedAmount.amountMicros / targetMicros) * 100);

  if (
    isSameMoney(goal.achievedAmount, achievedAmount) &&
    progressPercent === (goal.progressPercent ?? null)
  ) {
    return;
  }

  await client.mutation({
    updateSalesGoal: {
      __args: {
        id: goal.id,
        data: { achievedAmount, progressPercent },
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

const recomputeSalesGoals = async (
  client: RecordClient,
  isAffected: (goal: SalesGoalSnapshot) => boolean,
): Promise<void> => {
  const goals = await fetchAllPages<SalesGoalSnapshot>(
    client,
    'salesGoals',
    {},
    SALES_GOAL_SELECTION,
  );

  for (const goal of goals.filter(isAffected)) {
    await recomputeSalesGoal(client, goal);
  }
};

export const recomputeAllSalesGoals = (client: RecordClient): Promise<void> =>
  recomputeSalesGoals(client, () => true);

export const recomputeSalesGoalsOfDeals = async (
  client: RecordClient,
  deals: GoalDeal[],
): Promise<void> => {
  if (deals.length > 0) {
    await recomputeSalesGoals(client, (goal) =>
      deals.some((deal) => countsTowardsGoal(goal, deal)),
    );
  }
};
