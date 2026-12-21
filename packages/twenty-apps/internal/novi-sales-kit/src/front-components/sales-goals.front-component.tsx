import { useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import { useColorScheme, useTranslate } from 'twenty-sdk/front-component';
import {
  ALL_OWNERS,
  ALL_PIPELINES,
  type DealFilter,
  matchesOwner,
} from '../utils/deal-filter';
import { type Money, toMicros } from '../utils/money';
import { DealFilterBar, useDealFilterOptions } from './deal-filter-bar';
import { formatMoney } from './format-money';
import { useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type SalesGoalNode = {
  id: string;
  name?: string | null;
  ownerId?: string | null;
  endDate?: string | null;
  targetAmount?: Money | null;
  achievedAmount?: Money | null;
  progressPercent?: number | null;
};

const SALES_GOAL_ARGS = { orderBy: [{ endDate: 'DescNullsLast' }] };
const SALES_GOAL_NODE = {
  id: true,
  name: true,
  ownerId: true,
  endDate: true,
  targetAmount: { amountMicros: true, currencyCode: true },
  achievedAmount: { amountMicros: true, currencyCode: true },
  progressPercent: true,
};
const MAX_SHOWN_GOALS = 6;
const FALLBACK_CURRENCY = 'EUR';

const SalesGoalsWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const salesGoalsState = useRecords<SalesGoalNode>(
    'salesGoals',
    SALES_GOAL_ARGS,
    SALES_GOAL_NODE,
    1,
  );
  const filterOptions = useDealFilterOptions();
  const [filter, setFilter] = useState<DealFilter>({
    ownerId: ALL_OWNERS,
    pipelineId: ALL_PIPELINES,
  });

  if (salesGoalsState.status !== 'loaded') {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {salesGoalsState.status === 'loading'
          ? t('Loading')
          : t('Could not load sales goals')}
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const runningGoals = salesGoalsState.records
    .filter(
      (goal) =>
        (!goal.endDate || goal.endDate >= today) &&
        matchesOwner(goal.ownerId, filter.ownerId),
    )
    .slice(0, MAX_SHOWN_GOALS);

  return (
    <div
      style={{
        boxSizing: 'border-box',
        color: palette.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
        fontSize: 13,
        gap: 12,
        padding: 12,
        width: '100%',
      }}
    >
      <DealFilterBar
        filter={filter}
        labels={{ allOwners: t('All owners'), noOwner: t('No owner') }}
        options={filterOptions}
        palette={palette}
        onChange={setFilter}
      />
      {runningGoals.length === 0 && (
        <span style={{ color: palette.textMuted }}>
          {t('No running sales goal')}
        </span>
      )}
      {runningGoals.map((goal) => {
        const currencyCode =
          goal.targetAmount?.currencyCode ?? FALLBACK_CURRENCY;
        const progressPercent = goal.progressPercent ?? 0;

        return (
          <div key={goal.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{goal.name}</span>
              <span style={{ color: palette.textMuted }}>
                {formatMoney(toMicros(goal.achievedAmount) ?? 0, currencyCode, locale)}
                {' / '}
                {formatMoney(toMicros(goal.targetAmount) ?? 0, currencyCode, locale)}
                {' · '}
                {progressPercent} %
              </span>
            </div>
            <div style={{ background: palette.track, borderRadius: 4, height: 8 }}>
              <div
                style={{
                  background: progressPercent >= 100 ? palette.barDone : palette.bar,
                  borderRadius: 4,
                  height: 8,
                  width: `${Math.min(progressPercent, 100)}%`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SALES_GOALS_FRONT_COMPONENT_ID =
  'ff82b5bf-a142-4aea-bc25-5ddc2b155d45';

export default defineFrontComponent({
  universalIdentifier: SALES_GOALS_FRONT_COMPONENT_ID,
  name: 'Sales goals',
  description: 'Shows the progress of the running sales goals.',
  component: SalesGoalsWidget,
});
