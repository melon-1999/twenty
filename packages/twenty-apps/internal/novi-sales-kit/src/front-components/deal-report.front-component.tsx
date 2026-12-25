import { useEffect, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import { useColorScheme, useTranslate } from 'twenty-sdk/front-component';
import { LOST_REASON_OPTIONS } from '../fields/opportunity-lost-reason.field';
import {
  computeDealReport,
  type ReportDeal,
  type StageChange,
} from '../utils/compute-deal-report';
import {
  ALL_OWNERS,
  type DealFilter,
  matchesDealFilter,
  STANDARD_PIPELINE,
} from '../utils/deal-filter';
import { createMetadataClient } from '../utils/metadata-client';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { loadOpportunityFields } from '../utils/stage-requirements';
import { type Money, toMicros } from '../utils/money';
import { pickMainCurrency } from '../utils/pick-main-currency';
import { DealFilterBar, useDealFilterOptions } from './deal-filter-bar';
import { formatMoney } from './format-money';
import { TruncationNotice } from './truncation-notice';
import { useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type OpportunityNode = {
  id: string;
  createdAt: string;
  closeDate?: string | null;
  stage?: string | null;
  dealStatus?: string | null;
  lostReason?: string | null;
  ownerId?: string | null;
  pipelineId?: string | null;
  amount?: Money | null;
};

type Diff = Record<string, { before?: unknown; after?: unknown } | undefined>;

type TimelineNode = {
  happensAt: string;
  targetOpportunityId?: string | null;
  properties?: { diff?: Diff } | null;
};

type Period = '30' | '90' | '365' | 'ALL';

const PERIODS: Period[] = ['30', '90', '365', 'ALL'];
const OPPORTUNITY_ARGS = {};
const OPPORTUNITY_NODE = {
  id: true,
  createdAt: true,
  closeDate: true,
  stage: true,
  dealStatus: true,
  lostReason: true,
  ownerId: true,
  pipelineId: true,
  amount: { amountMicros: true, currencyCode: true },
};
const TIMELINE_ARGS = { filter: { targetOpportunityId: { is: 'NOT_NULL' } } };
const TIMELINE_NODE = {
  happensAt: true,
  targetOpportunityId: true,
  properties: true,
};
const MAX_OPPORTUNITY_PAGES = 10;
const MAX_TIMELINE_PAGES = 15;
const FALLBACK_CURRENCY = 'EUR';
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const isClosedStatus = (value: unknown): boolean =>
  value === DEAL_STATUS.WON || value === DEAL_STATUS.LOST;

const useStageLabels = (): Record<string, string> => {
  const [labels, setLabels] = useState<Record<string, string>>({});

  useEffect(() => {
    let isCancelled = false;

    loadOpportunityFields(createMetadataClient())
      .then(({ stageOptions }) => {
        if (!isCancelled) {
          setLabels(
            Object.fromEntries(
              [...stageOptions]
                .sort((a, b) => a.position - b.position)
                .map((option) => [option.value, option.label]),
            ),
          );
        }
      })
      .catch(() => undefined);

    return () => {
      isCancelled = true;
    };
  }, []);

  return labels;
};

const DealReportWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const opportunitiesState = useRecords<OpportunityNode>(
    'opportunities',
    OPPORTUNITY_ARGS,
    OPPORTUNITY_NODE,
    MAX_OPPORTUNITY_PAGES,
  );
  const timelineState = useRecords<TimelineNode>(
    'timelineActivities',
    TIMELINE_ARGS,
    TIMELINE_NODE,
    MAX_TIMELINE_PAGES,
  );
  const filterOptions = useDealFilterOptions();
  const stageLabels = useStageLabels();
  const [filter, setFilter] = useState<DealFilter>({
    ownerId: ALL_OWNERS,
    pipelineId: STANDARD_PIPELINE,
  });
  const [period, setPeriod] = useState<Period>('90');

  if (
    opportunitiesState.status !== 'loaded' ||
    timelineState.status !== 'loaded'
  ) {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {opportunitiesState.status === 'error' ||
        timelineState.status === 'error'
          ? t('Could not load opportunities')
          : t('Loading')}
      </div>
    );
  }

  const stageChanges: StageChange[] = [];
  const closedAtById = new Map<string, string>();

  for (const node of timelineState.records) {
    const diff = node.properties?.diff;
    const opportunityId = node.targetOpportunityId;

    if (!diff || !opportunityId) {
      continue;
    }

    const stage = diff.stage;

    if (typeof stage?.before === 'string' && typeof stage.after === 'string') {
      stageChanges.push({
        opportunityId,
        happensAt: node.happensAt,
        fromStage: stage.before,
        toStage: stage.after,
      });
    }

    if (isClosedStatus(diff.dealStatus?.after)) {
      const previous = closedAtById.get(opportunityId);

      if (!previous || previous < node.happensAt) {
        closedAtById.set(opportunityId, node.happensAt);
      }
    }
  }

  const filteredOpportunities = opportunitiesState.records.filter(
    (opportunity) => matchesDealFilter(opportunity, filter),
  );
  const currencyCode = pickMainCurrency(
    filteredOpportunities.map((opportunity) => opportunity.amount),
    FALLBACK_CURRENCY,
  );
  const deals: ReportDeal[] = filteredOpportunities.map((opportunity) => ({
    id: opportunity.id,
    dealStatus: opportunity.dealStatus ?? null,
    createdAt: opportunity.createdAt,
    closedAt: isClosedStatus(opportunity.dealStatus)
      ? (closedAtById.get(opportunity.id) ?? opportunity.closeDate ?? null)
      : null,
    amountMicros:
      opportunity.amount?.currencyCode === currencyCode
        ? (toMicros(opportunity.amount) ?? 0)
        : 0,
    lostReason: opportunity.lostReason ?? null,
  }));
  const periodStart =
    period === 'ALL' ? null : new Date(Date.now() - Number(period) * DAY_IN_MS);
  const report = computeDealReport(deals, stageChanges, periodStart);

  const stageLabel = (value: string): string => stageLabels[value] ?? value;
  const stageKeys = Object.keys(stageLabels);
  const stageOrder = (value: string): number => {
    const index = stageKeys.indexOf(value);

    return index === -1 ? stageKeys.length : index;
  };
  const lostReasonLabel = (value: string): string =>
    value === ''
      ? t('No reason')
      : (LOST_REASON_OPTIONS.find((option) => option.value === value)?.label ??
        value);
  const formatDays = (days: number | null): string =>
    days === null
      ? '-'
      : t('{days} days', { days: days.toLocaleString(locale) });
  const periodLabels: Record<Period, string> = {
    '30': t('Last 30 days'),
    '90': t('Last 90 days'),
    '365': t('Last 12 months'),
    ALL: t('All time'),
  };

  const kpis: { label: string; value: string }[] = [
    {
      label: t('Win rate'),
      value:
        report.winRateByCountPercent === null
          ? '-'
          : `${report.winRateByCountPercent} %`,
    },
    {
      label: t('Win rate by value'),
      value:
        report.winRateByValuePercent === null
          ? '-'
          : `${report.winRateByValuePercent} %`,
    },
    {
      label: t('Won'),
      value: `${report.wonCount} · ${formatMoney(report.wonMicros, currencyCode, locale)}`,
    },
    {
      label: t('Lost'),
      value: `${report.lostCount} · ${formatMoney(report.lostMicros, currencyCode, locale)}`,
    },
    {
      label: t('Average time to win'),
      value: formatDays(report.averageDaysToWin),
    },
    {
      label: t('Average time to lose'),
      value: formatDays(report.averageDaysToLose),
    },
    {
      label: t('Average won deal'),
      value:
        report.averageWonMicros === null
          ? '-'
          : formatMoney(report.averageWonMicros, currencyCode, locale),
    },
  ];
  const sectionTitle = {
    color: palette.textMuted,
    fontSize: 12,
    fontWeight: 600,
  };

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
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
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
        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value as Period)}
          style={{
            background: 'transparent',
            border: `1px solid ${palette.border}`,
            borderRadius: 4,
            color: palette.text,
            fontFamily: 'inherit',
            fontSize: 12,
            padding: '4px 6px',
          }}
        >
          {PERIODS.map((candidate) => (
            <option key={candidate} value={candidate}>
              {periodLabels[candidate]}
            </option>
          ))}
        </select>
      </div>
      <TruncationNotice
        kind="deals"
        locale={locale}
        palette={palette}
        state={opportunitiesState}
      />
      <TruncationNotice
        kind="activities"
        locale={locale}
        palette={palette}
        state={timelineState}
      />

      <div
        style={{
          display: 'grid',
          gap: 8,
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
        }}
      >
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            style={{
              border: `1px solid ${palette.border}`,
              borderRadius: 6,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              padding: 8,
            }}
          >
            <span style={{ color: palette.textMuted, fontSize: 12 }}>
              {kpi.label}
            </span>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{kpi.value}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <div
          style={{
            display: 'flex',
            flex: '1 1 260px',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <span style={sectionTitle}>
            {t('Time in stage and deals entering it')}
          </span>
          {report.stageDurations.length === 0 ? (
            <span style={{ color: palette.textMuted }}>
              {t('No stage changes yet')}
            </span>
          ) : (
            [...report.stageDurations]
              .sort((a, b) => stageOrder(a.stage) - stageOrder(b.stage))
              .map((row) => (
                <div
                  key={row.stage}
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span>{stageLabel(row.stage)}</span>
                  <span style={{ color: palette.textMuted }}>
                    {formatDays(row.averageDays)} · {row.enteredCount}
                  </span>
                </div>
              ))
          )}
        </div>
        <div
          style={{
            display: 'flex',
            flex: '1 1 200px',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <span style={sectionTitle}>{t('Lost reasons')}</span>
          {report.lostReasonCounts.length === 0 ? (
            <span style={{ color: palette.textMuted }}>
              {t('No lost deals')}
            </span>
          ) : (
            report.lostReasonCounts.map((row) => (
              <div
                key={row.reason}
                style={{ display: 'flex', justifyContent: 'space-between' }}
              >
                <span>{lostReasonLabel(row.reason)}</span>
                <span style={{ color: palette.textMuted }}>{row.count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const DEAL_REPORT_FRONT_COMPONENT_ID =
  '519d1680-6499-4c3d-8f8b-932ccb474680';

export default defineFrontComponent({
  universalIdentifier: DEAL_REPORT_FRONT_COMPONENT_ID,
  name: 'Deal report',
  description:
    'Win rate, time to close, time in each stage and lost reasons for a chosen period.',
  component: DealReportWidget,
});
