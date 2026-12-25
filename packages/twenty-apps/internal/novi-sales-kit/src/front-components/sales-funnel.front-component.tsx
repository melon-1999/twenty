import { useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import { useColorScheme, useTranslate } from 'twenty-sdk/front-component';
import {
  computeFunnel,
  FUNNEL_STAGES,
  type FunnelStage,
} from '../utils/compute-funnel';
import {
  ALL_OWNERS,
  type DealFilter,
  matchesDealFilter,
  STANDARD_PIPELINE,
} from '../utils/deal-filter';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import {
  buildPipelineKey,
  buildPipelineStages,
} from '../utils/pipeline-stages';
import { type Money, toMicros } from '../utils/money';
import { pickMainCurrency } from '../utils/pick-main-currency';
import { DealFilterBar, useDealFilterOptions } from './deal-filter-bar';
import { formatMoney } from './format-money';
import { TruncationNotice } from './truncation-notice';
import { useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type OpportunityNode = {
  stage?: string | null;
  dealStatus?: string | null;
  ownerId?: string | null;
  pipelineId?: string | null;
  amount?: Money | null;
};

const OPPORTUNITY_ARGS = {};
const OPPORTUNITY_NODE = {
  stage: true,
  dealStatus: true,
  ownerId: true,
  pipelineId: true,
  amount: { amountMicros: true, currencyCode: true },
};
const MAX_PAGES = 10;
const FALLBACK_CURRENCY = 'EUR';

const SalesFunnelWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const opportunitiesState = useRecords<OpportunityNode>(
    'opportunities',
    OPPORTUNITY_ARGS,
    OPPORTUNITY_NODE,
    MAX_PAGES,
  );
  const filterOptions = useDealFilterOptions();
  const [filter, setFilter] = useState<DealFilter>({
    ownerId: ALL_OWNERS,
    pipelineId: STANDARD_PIPELINE,
  });

  const stageLabels: Record<FunnelStage, string> = {
    NEW: t('New'),
    SCREENING: t('Screening'),
    MEETING: t('Meeting'),
    PROPOSAL: t('Proposal'),
    CUSTOMER: t('Customer'),
  };

  if (opportunitiesState.status !== 'loaded') {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {opportunitiesState.status === 'loading'
          ? t('Loading')
          : t('Could not load opportunities')}
      </div>
    );
  }

  const pipeline = filterOptions.pipelines.find(
    (candidate) => candidate.id === filter.pipelineId,
  );
  // A custom pipeline has no won stage, its won deals get their own last row.
  const pipelineStages = pipeline?.id
    ? buildPipelineStages(pipeline, buildPipelineKey(pipeline.id))
    : [];
  const funnelLabels = pipeline
    ? [...pipelineStages.map((stage) => stage.name), t('Won')]
    : FUNNEL_STAGES.map((stage) => stageLabels[stage]);
  const stageIndexOf = (opportunity: OpportunityNode): number =>
    pipeline
      ? opportunity.dealStatus === DEAL_STATUS.WON
        ? pipelineStages.length
        : pipelineStages.findIndex((stage) => stage.value === opportunity.stage)
      : FUNNEL_STAGES.indexOf(opportunity.stage as FunnelStage);

  const filteredOpportunities = opportunitiesState.records.filter(
    (opportunity) => matchesDealFilter(opportunity, filter),
  );
  const currencyCode = pickMainCurrency(
    filteredOpportunities.map((opportunity) => opportunity.amount),
    FALLBACK_CURRENCY,
  );
  const rows = computeFunnel(
    filteredOpportunities.map((opportunity) => ({
      stageIndex: stageIndexOf(opportunity),
      amountMicros:
        opportunity.amount?.currencyCode === currencyCode
          ? (toMicros(opportunity.amount) ?? 0)
          : 0,
    })),
    funnelLabels.length,
  );
  const lastStageIndex = funnelLabels.length - 1;

  return (
    <div
      style={{
        boxSizing: 'border-box',
        color: palette.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
        fontSize: 13,
        gap: 10,
        height: '100%',
        overflow: 'auto',
        padding: 12,
        width: '100%',
      }}
    >
      <DealFilterBar
        filter={filter}
        labels={{
          allOwners: t('All owners'),
          noOwner: t('No owner'),
          standardPipeline: t('Standard pipeline'),
        }}
        options={filterOptions}
        palette={palette}
        onChange={setFilter}
      />
      <TruncationNotice
        kind="deals"
        locale={locale}
        palette={palette}
        state={opportunitiesState}
      />
      {rows.map((row) => (
        <div key={row.stageIndex} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>
              {funnelLabels[row.stageIndex]}
              {row.conversionFromPreviousPercent !== null && (
                <span style={{ color: palette.textMuted, marginLeft: 8 }}>
                  {row.conversionFromPreviousPercent} %
                </span>
              )}
            </span>
            <span style={{ color: palette.textMuted }}>
              {row.reachedCount} ·{' '}
              {formatMoney(row.reachedMicros, currencyCode, locale)}
            </span>
          </div>
          <div
            style={{
              alignSelf: 'center',
              background: row.stageIndex === lastStageIndex ? palette.barDone : palette.bar,
              borderRadius: 4,
              height: 18,
              minWidth: 4,
              width: `${row.shareOfFirstPercent}%`,
            }}
          />
        </div>
      ))}
    </div>
  );
};

export const SALES_FUNNEL_FRONT_COMPONENT_ID =
  '648b9723-7468-4ccc-aa60-2a90da1df880';

export default defineFrontComponent({
  universalIdentifier: SALES_FUNNEL_FRONT_COMPONENT_ID,
  name: 'Sales funnel',
  description:
    'Shows how many opportunities reached each stage and the conversion between stages.',
  component: SalesFunnelWidget,
});
