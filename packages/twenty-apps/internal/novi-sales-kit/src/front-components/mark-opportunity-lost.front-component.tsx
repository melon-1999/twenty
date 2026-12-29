import { useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  closeSidePanel,
  useColorScheme,
  useRecordId,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { LOST_REASON_OPTIONS } from '../fields/opportunity-lost-reason.field';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { closeOpportunitiesWithResult } from './close-opportunities';
import { getWidgetPalette } from './widget-palette';

export const MARK_OPPORTUNITY_LOST_FRONT_COMPONENT_ID =
  'aed30d59-ca90-4a6a-9948-9a41e8517815';

const MarkOpportunityLost = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const selectedRecordIds = useSelectedRecordIds();
  const pageRecordId = useRecordId();
  const [isSaving, setIsSaving] = useState(false);
  const recordIds =
    selectedRecordIds.length > 0
      ? selectedRecordIds
      : pageRecordId
        ? [pageRecordId]
        : [];
  const isDisabled = isSaving || recordIds.length === 0;

  const handleReasonClick = async (lostReason: string) => {
    setIsSaving(true);

    try {
      const { failedCount } = await closeOpportunitiesWithResult({
        recordIds,
        data: { dealStatus: DEAL_STATUS.LOST, lostReason },
        locale,
        successMessage: t('Marked as lost'),
        errorMessage: t('The deal could not be updated'),
      });

      if (failedCount === 0) {
        await closeSidePanel();
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        color: palette.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        gap: 8,
        padding: 16,
      }}
    >
      <span style={{ color: palette.textMuted }}>
        {t('Why was the deal lost?')}
      </span>
      {recordIds.length > 1 && (
        <span>{`${t('Deals')}: ${recordIds.length}`}</span>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {LOST_REASON_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={isDisabled}
            onClick={() => handleReasonClick(option.value)}
            style={{
              background: 'transparent',
              border: `1px solid ${palette.border}`,
              borderRadius: 4,
              color: palette.text,
              cursor: isDisabled ? 'default' : 'pointer',
              fontFamily: 'inherit',
              fontSize: 12,
              opacity: isDisabled ? 0.6 : 1,
              padding: '5px 10px',
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: MARK_OPPORTUNITY_LOST_FRONT_COMPONENT_ID,
  name: 'mark-opportunity-lost',
  description: 'Asks for the lost reason and marks the selected deals as lost',
  component: MarkOpportunityLost,
});
