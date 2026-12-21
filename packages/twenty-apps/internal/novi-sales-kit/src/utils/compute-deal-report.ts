import { DEAL_STATUS } from './opportunity-stages';

export type ReportDeal = {
  id: string;
  dealStatus: string | null;
  createdAt: string;
  closedAt: string | null;
  amountMicros: number;
  lostReason: string | null;
};

export type StageChange = {
  opportunityId: string;
  happensAt: string;
  fromStage: string;
  toStage: string;
};

export type StageDuration = {
  stage: string;
  averageDays: number;
  enteredCount: number;
};

export type DealReport = {
  wonCount: number;
  lostCount: number;
  wonMicros: number;
  lostMicros: number;
  winRateByCountPercent: number | null;
  winRateByValuePercent: number | null;
  averageDaysToWin: number | null;
  averageDaysToLose: number | null;
  averageWonMicros: number | null;
  lostReasonCounts: { reason: string; count: number }[];
  stageDurations: StageDuration[];
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const daysBetween = (from: string, to: string): number =>
  Math.max(0, (new Date(to).getTime() - new Date(from).getTime()) / DAY_IN_MS);

const average = (values: number[]): number | null =>
  values.length === 0
    ? null
    : Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;

const percent = (part: number, whole: number): number | null =>
  whole === 0 ? null : Math.round((part / whole) * 100);

export const isInPeriod = (
  date: string | null,
  periodStart: Date | null,
): boolean =>
  periodStart === null || (date !== null && new Date(date) >= periodStart);

// A deal spends the time between entering a stage and leaving it there; the
// first stage starts at creation. Only stays that ended count.
export const computeStageDurations = (
  changes: StageChange[],
  createdAtById: Map<string, string>,
  periodStart: Date | null,
): StageDuration[] => {
  const changesByDeal = new Map<string, StageChange[]>();

  for (const change of changes) {
    changesByDeal.set(change.opportunityId, [
      ...(changesByDeal.get(change.opportunityId) ?? []),
      change,
    ]);
  }

  const daysByStage = new Map<string, number[]>();
  const enteredByStage = new Map<string, number>();

  for (const [opportunityId, dealChanges] of changesByDeal) {
    const sorted = [...dealChanges].sort((a, b) =>
      a.happensAt.localeCompare(b.happensAt),
    );
    let enteredAt = createdAtById.get(opportunityId) ?? null;

    for (const change of sorted) {
      if (enteredAt !== null && isInPeriod(change.happensAt, periodStart)) {
        daysByStage.set(change.fromStage, [
          ...(daysByStage.get(change.fromStage) ?? []),
          daysBetween(enteredAt, change.happensAt),
        ]);
      }

      if (isInPeriod(change.happensAt, periodStart)) {
        enteredByStage.set(change.toStage, (enteredByStage.get(change.toStage) ?? 0) + 1);
      }

      enteredAt = change.happensAt;
    }
  }

  const stages = new Set([...daysByStage.keys(), ...enteredByStage.keys()]);

  return [...stages].map((stage) => ({
    stage,
    averageDays: average(daysByStage.get(stage) ?? []) ?? 0,
    enteredCount: enteredByStage.get(stage) ?? 0,
  }));
};

export const computeDealReport = (
  deals: ReportDeal[],
  changes: StageChange[],
  periodStart: Date | null,
): DealReport => {
  const closedInPeriod = deals.filter((deal) =>
    isInPeriod(deal.closedAt, periodStart),
  );
  const won = closedInPeriod.filter((deal) => deal.dealStatus === DEAL_STATUS.WON);
  const lost = closedInPeriod.filter((deal) => deal.dealStatus === DEAL_STATUS.LOST);
  const sumMicros = (list: ReportDeal[]) =>
    list.reduce((sum, deal) => sum + deal.amountMicros, 0);
  const wonMicros = sumMicros(won);
  const lostMicros = sumMicros(lost);
  const reasonCounts = new Map<string, number>();

  for (const deal of lost) {
    const reason = deal.lostReason ?? '';

    reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1);
  }

  const dealIds = new Set(deals.map((deal) => deal.id));

  return {
    wonCount: won.length,
    lostCount: lost.length,
    wonMicros,
    lostMicros,
    winRateByCountPercent: percent(won.length, won.length + lost.length),
    winRateByValuePercent: percent(wonMicros, wonMicros + lostMicros),
    averageDaysToWin: average(
      won.flatMap((deal) => (deal.closedAt ? [daysBetween(deal.createdAt, deal.closedAt)] : [])),
    ),
    averageDaysToLose: average(
      lost.flatMap((deal) => (deal.closedAt ? [daysBetween(deal.createdAt, deal.closedAt)] : [])),
    ),
    averageWonMicros: won.length === 0 ? null : Math.round(wonMicros / won.length),
    lostReasonCounts: [...reasonCounts.entries()]
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count),
    stageDurations: computeStageDurations(
      changes.filter((change) => dealIds.has(change.opportunityId)),
      new Map(deals.map((deal) => [deal.id, deal.createdAt])),
      periodStart,
    ),
  };
};
