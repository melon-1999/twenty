import { useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  navigate,
  useColorScheme,
  useTranslate,
} from 'twenty-sdk/front-component';
import {
  addMonths,
  computeForecastTimeline,
  shiftCloseDate,
  startOfMonth,
  type TimelineColumn,
  type TimelineDeal,
} from '../utils/compute-forecast-timeline';
import {
  ALL_OWNERS,
  ALL_PIPELINES,
  type DealFilter,
  matchesDealFilter,
} from '../utils/deal-filter';
import { type Money, toMicros } from '../utils/money';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { createRecordClient } from '../utils/record-client';
import { pickMainCurrency } from '../utils/pick-main-currency';
import { DealFilterBar, useDealFilterOptions } from './deal-filter-bar';
import { formatMoney } from './format-money';
import { TruncationNotice } from './truncation-notice';
import { useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type OpportunityNode = {
  id: string;
  name?: string | null;
  closeDate?: string | null;
  dealStatus?: string | null;
  ownerId?: string | null;
  pipelineId?: string | null;
  amount?: Money | null;
  weightedAmount?: Money | null;
};

const OPPORTUNITY_ARGS = {
  filter: { dealStatus: { in: [DEAL_STATUS.OPEN, DEAL_STATUS.WON] } },
};
const OPPORTUNITY_NODE = {
  id: true,
  name: true,
  closeDate: true,
  dealStatus: true,
  ownerId: true,
  pipelineId: true,
  amount: { amountMicros: true, currencyCode: true },
  weightedAmount: { amountMicros: true, currencyCode: true },
};
const MAX_PAGES = 10;
const MONTH_COUNT = 6;
const MAX_DEALS_PER_COLUMN = 8;
const FALLBACK_CURRENCY = 'EUR';

const ForecastTimelineWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const opportunitiesState = useRecords<OpportunityNode>(
    'opportunities',
    OPPORTUNITY_ARGS,
    OPPORTUNITY_NODE,
    MAX_PAGES,
  );
  const [monthOffset, setMonthOffset] = useState(0);
  const [closeDateById, setCloseDateById] = useState<Record<string, string>>(
    {},
  );
  const [busyDealId, setBusyDealId] = useState<string | null>(null);
  const filterOptions = useDealFilterOptions();
  const [filter, setFilter] = useState<DealFilter>({
    ownerId: ALL_OWNERS,
    pipelineId: ALL_PIPELINES,
  });

  if (opportunitiesState.status !== 'loaded') {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {opportunitiesState.status === 'loading'
          ? t('Loading')
          : t('Could not load opportunities')}
      </div>
    );
  }

  const now = new Date();
  const filteredOpportunities = opportunitiesState.records.filter(
    (opportunity) => matchesDealFilter(opportunity, filter),
  );
  const currencyCode = pickMainCurrency(
    filteredOpportunities.map((opportunity) => opportunity.amount),
    FALLBACK_CURRENCY,
  );
  const microsOf = (money: Money | null | undefined) =>
    money?.currencyCode === currencyCode ? (toMicros(money) ?? 0) : 0;
  const deals: TimelineDeal[] = filteredOpportunities.map(
    (opportunity) => ({
      id: opportunity.id,
      name: opportunity.name ?? '',
      closeDate: closeDateById[opportunity.id] ?? opportunity.closeDate ?? null,
      dealStatus: opportunity.dealStatus ?? null,
      amountMicros: microsOf(opportunity.amount),
      weightedMicros: microsOf(opportunity.weightedAmount),
    }),
  );
  const columns = computeForecastTimeline(
    deals,
    addMonths(startOfMonth(now), monthOffset),
    MONTH_COUNT,
    now,
  ).filter((column) => column.kind === 'month' || column.deals.length > 0);

  const moveDeal = (deal: TimelineDeal, monthCount: number) => {
    if (deal.closeDate === null) {
      return;
    }

    const closeDate = shiftCloseDate(deal.closeDate, monthCount);

    setBusyDealId(deal.id);
    createRecordClient()
      .mutation({
        updateOpportunity: {
          __args: { id: deal.id, data: { closeDate } },
          id: true,
        },
      })
      .then(() =>
        setCloseDateById((current) => ({ ...current, [deal.id]: closeDate })),
      )
      .catch(() => undefined)
      .finally(() => setBusyDealId(null));
  };

  const columnTitle = (column: TimelineColumn) =>
    column.kind === 'overdue'
      ? t('Overdue')
      : column.kind === 'undated'
        ? t('No close date')
        : (column.monthStart?.toLocaleDateString(locale, {
            month: 'long',
            year: 'numeric',
          }) ?? '');

  const plainButtonStyle = {
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
    padding: '2px 8px',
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
        padding: 12,
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <button
          type="button"
          style={plainButtonStyle}
          title={t('Earlier')}
          onClick={() => setMonthOffset(monthOffset - 1)}
        >
          ‹
        </button>
        <button
          type="button"
          style={plainButtonStyle}
          onClick={() => setMonthOffset(0)}
        >
          {t('Today')}
        </button>
        <button
          type="button"
          style={plainButtonStyle}
          title={t('Later')}
          onClick={() => setMonthOffset(monthOffset + 1)}
        >
          ›
        </button>
        <DealFilterBar
          filter={filter}
          labels={{
            allOwners: t('All owners'),
            noOwner: t('No owner'),
            allPipelines: t('All pipelines'),
            standardPipeline: t('Standard pipeline'),
          }}
          options={filterOptions}
          palette={palette}
          onChange={setFilter}
        />
      </div>
      <TruncationNotice
        kind="deals"
        locale={locale}
        palette={palette}
        state={opportunitiesState}
      />

      <div
        style={{
          alignItems: 'flex-start',
          display: 'flex',
          flex: 1,
          gap: 8,
          minHeight: 0,
          overflow: 'auto',
        }}
      >
        {columns.map((column) => (
          <div
            key={column.key}
            style={{
              display: 'flex',
              flex: '1 0 170px',
              flexDirection: 'column',
              gap: 6,
              minWidth: 170,
            }}
          >
            <div
              style={{
                borderBottom: `2px solid ${
                  column.kind === 'overdue' ? palette.danger : palette.border
                }`,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                paddingBottom: 6,
              }}
            >
              <span style={{ fontWeight: 600 }}>{columnTitle(column)}</span>
              <span>
                {formatMoney(column.openMicros, currencyCode, locale)}
                <span style={{ color: palette.textMuted, marginLeft: 6 }}>
                  {t('weighted')}{' '}
                  {formatMoney(column.weightedMicros, currencyCode, locale)}
                </span>
              </span>
              {column.wonMicros > 0 && (
                <span style={{ color: palette.barDone }}>
                  {t('Won')}{' '}
                  {formatMoney(column.wonMicros, currencyCode, locale)}
                </span>
              )}
            </div>

            {column.deals.slice(0, MAX_DEALS_PER_COLUMN).map((deal) => {
              const isWon = deal.dealStatus === DEAL_STATUS.WON;

              return (
                <div
                  key={deal.id}
                  style={{
                    border: `1px solid ${isWon ? palette.barDone : palette.border}`,
                    borderRadius: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    padding: 6,
                  }}
                >
                  <button
                    type="button"
                    title={deal.name}
                    onClick={() =>
                      navigate(AppPath.RecordShowPage, {
                        objectNameSingular: 'opportunity',
                        objectRecordId: deal.id,
                      })
                    }
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: palette.text,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontSize: 13,
                      overflow: 'hidden',
                      padding: 0,
                      textAlign: 'left',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {deal.name}
                  </button>
                  <div
                    style={{
                      alignItems: 'center',
                      color: palette.textMuted,
                      display: 'flex',
                      gap: 4,
                    }}
                  >
                    <span style={{ flex: 1 }}>
                      {formatMoney(deal.amountMicros, currencyCode, locale)}
                    </span>
                    {!isWon && deal.closeDate !== null && (
                      <>
                        <button
                          type="button"
                          disabled={busyDealId !== null}
                          title={t('One month earlier')}
                          style={plainButtonStyle}
                          onClick={() => moveDeal(deal, -1)}
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          disabled={busyDealId !== null}
                          title={t('One month later')}
                          style={plainButtonStyle}
                          onClick={() => moveDeal(deal, 1)}
                        >
                          ›
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {column.deals.length > MAX_DEALS_PER_COLUMN && (
              <span style={{ color: palette.textMuted }}>
                +{column.deals.length - MAX_DEALS_PER_COLUMN} {t('more')}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const FORECAST_TIMELINE_FRONT_COMPONENT_ID =
  '4df88979-7d0f-47db-8d5b-9f6ccdc58295';

export default defineFrontComponent({
  universalIdentifier: FORECAST_TIMELINE_FRONT_COMPONENT_ID,
  name: 'Forecast timeline',
  description:
    'Shows open and won deals by close month with the open, weighted and won amount per month.',
  component: ForecastTimelineWidget,
});
