export const FUNNEL_STAGES = [
  'NEW',
  'SCREENING',
  'MEETING',
  'PROPOSAL',
  'CUSTOMER',
] as const;

export type FunnelStage = (typeof FUNNEL_STAGES)[number];

export type FunnelOpportunity = {
  stage?: string | null;
  amountMicros: number;
};

export type FunnelRow = {
  stage: FunnelStage;
  reachedCount: number;
  reachedMicros: number;
  shareOfFirstPercent: number;
  conversionFromPreviousPercent: number | null;
};

// Twenty keeps no stage history, so an opportunity counts as having reached
// every stage up to the one it is in now.
export const computeFunnel = (
  opportunities: FunnelOpportunity[],
): FunnelRow[] => {
  const rows = FUNNEL_STAGES.map((stage, stageIndex) => {
    const reached = opportunities.filter(
      (opportunity) =>
        FUNNEL_STAGES.indexOf(opportunity.stage as FunnelStage) >= stageIndex,
    );

    return {
      stage,
      reachedCount: reached.length,
      reachedMicros: reached.reduce(
        (sum, opportunity) => sum + opportunity.amountMicros,
        0,
      ),
    };
  });
  const firstCount = rows[0].reachedCount;

  return rows.map((row, index) => {
    const previousCount = index === 0 ? 0 : rows[index - 1].reachedCount;

    return {
      ...row,
      shareOfFirstPercent:
        firstCount === 0 ? 0 : Math.round((row.reachedCount / firstCount) * 100),
      conversionFromPreviousPercent:
        index === 0 || previousCount === 0
          ? null
          : Math.round((row.reachedCount / previousCount) * 100),
    };
  });
};
