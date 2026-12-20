import { defineFrontComponent } from 'twenty-sdk/define';
import { useColorScheme, useTranslate } from 'twenty-sdk/front-component';
import {
  computeFunnel,
  type FunnelStage,
} from '../utils/compute-funnel';
import { type Money, toMicros } from '../utils/money';
import { pickMainCurrency } from '../utils/pick-main-currency';
import { formatMoney } from './format-money';
import { useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type OpportunityNode = { stage?: string | null; amount?: Money | null };

const OPPORTUNITY_ARGS = {};
const OPPORTUNITY_NODE = {
  stage: true,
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

  const currencyCode = pickMainCurrency(
    opportunitiesState.records.map((opportunity) => opportunity.amount),
    FALLBACK_CURRENCY,
  );
  const rows = computeFunnel(
    opportunitiesState.records.map((opportunity) => ({
      stage: opportunity.stage,
      amountMicros:
        opportunity.amount?.currencyCode === currencyCode
          ? (toMicros(opportunity.amount) ?? 0)
          : 0,
    })),
  );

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
        padding: 12,
        width: '100%',
      }}
    >
      {rows.map((row) => (
        <div key={row.stage} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>
              {stageLabels[row.stage]}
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
              background: row.stage === 'CUSTOMER' ? palette.barDone : palette.bar,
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
