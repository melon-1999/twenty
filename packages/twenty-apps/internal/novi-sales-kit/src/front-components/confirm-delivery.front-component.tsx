import { useEffect, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  closeSidePanel,
  enqueueSnackbar,
  useColorScheme,
  useRecordId,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import {
  confirmDelivery,
  type DeliveryDraft,
  fetchDeliveryDraft,
} from '../utils/confirm-delivery';
import { createRecordClient } from '../utils/record-client';
import { getWidgetPalette } from './widget-palette';

export const CONFIRM_DELIVERY_FRONT_COMPONENT_ID =
  'bf08ce98-4c4d-4d1c-a645-19d09acd43fd';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; draft: DeliveryDraft };

// The Swedish date format is the ISO one, in local time.
const getToday = (): string => new Date().toLocaleDateString('sv-SE');

const formatDate = (isoDate: string, locale: string): string =>
  new Date(`${isoDate.slice(0, 10)}T00:00:00`).toLocaleDateString(locale);

const ConfirmDelivery = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const selectedRecordIds = useSelectedRecordIds();
  const pageRecordId = useRecordId();
  const recordId = selectedRecordIds[0] ?? pageRecordId;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [deliveryDate, setDeliveryDate] = useState(getToday);
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);
  const [serialNumbers, setSerialNumbers] = useState<Record<string, string>>(
    {},
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!recordId) {
      return;
    }

    let isCancelled = false;

    fetchDeliveryDraft(createRecordClient(), recordId)
      .then((draft) => {
        if (isCancelled) {
          return;
        }

        const openUnitIds = (draft?.units ?? [])
          .filter(
            ({ createdDevice, isPreselected }) =>
              !createdDevice && isPreselected,
          )
          .map(({ id }) => id);

        setState(draft ? { status: 'loaded', draft } : { status: 'error' });
        setDeliveryDate(
          (openUnitIds.length === 0 &&
            draft?.actualDeliveryDate?.slice(0, 10)) ||
            getToday(),
        );
        setSelectedUnitIds(openUnitIds);
      })
      .catch(() => {
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [recordId]);

  const messageStyle = { color: palette.textMuted, fontSize: 13, padding: 16 };

  if (!recordId || state.status === 'error') {
    return <div style={messageStyle}>{t('Could not load the deal')}</div>;
  }

  if (state.status === 'loading') {
    return <div style={messageStyle}>{t('Loading')}</div>;
  }

  const { draft } = state;

  if (!draft.isWon) {
    return (
      <div style={messageStyle}>
        {t('Mark the deal as won first, then confirm the delivery')}
      </div>
    );
  }

  const fieldStyle = {
    boxSizing: 'border-box' as const,
    width: '100%',
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    fontFamily: 'inherit',
    fontSize: 13,
    padding: '6px 8px',
  };
  const labelStyle = {
    display: 'block',
    color: palette.textMuted,
    fontSize: 12,
    margin: '14px 0 6px',
  };
  const isDisabled = isSaving || deliveryDate === '';

  const toggleUnit = (unitId: string) =>
    setSelectedUnitIds((unitIds) =>
      unitIds.includes(unitId)
        ? unitIds.filter((id) => id !== unitId)
        : [...unitIds, unitId],
    );

  const handleConfirm = async () => {
    setIsSaving(true);

    try {
      const count = await confirmDelivery(createRecordClient(), recordId, {
        deliveryDate,
        devices: selectedUnitIds.map((unitId) => ({
          unitId,
          serialNumber: serialNumbers[unitId] ?? '',
        })),
      });

      await enqueueSnackbar({
        message: t('Delivery confirmed, devices created: {count}', { count }),
        variant: 'success',
      });
      await closeSidePanel();
    } catch {
      setIsSaving(false);
      await enqueueSnackbar({
        message: t(
          'The delivery could not be confirmed completely. Try again, nothing is created twice',
        ),
        variant: 'error',
      });
    }
  };

  return (
    <div
      style={{
        color: palette.text,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        padding: 16,
      }}
    >
      <label style={{ ...labelStyle, marginTop: 0 }} htmlFor="delivery-date">
        {t('Delivered on')}
      </label>
      <input
        id="delivery-date"
        type="date"
        value={deliveryDate}
        onChange={(event) => setDeliveryDate(event.target.value)}
        style={fieldStyle}
      />
      {draft.promisedDeliveryDate && (
        <div style={{ color: palette.textMuted, fontSize: 12, marginTop: 6 }}>
          {t('Promised: {date}', {
            date: formatDate(draft.promisedDeliveryDate, locale),
          })}
        </div>
      )}
      <span style={labelStyle}>{t('Create as devices')}</span>
      {draft.units.length === 0 && (
        <div style={{ color: palette.textMuted }}>
          {t('The deal has no line items, only the date is saved')}
        </div>
      )}
      {draft.units.map(({ id, productName, createdDevice }) => {
        const isSelected = selectedUnitIds.includes(id);
        const label = productName || t('Without name');

        return (
          <div key={id} style={{ marginBottom: 10 }}>
            <label style={{ alignItems: 'center', display: 'flex', gap: 6 }}>
              <input
                type="checkbox"
                checked={createdDevice !== null || isSelected}
                disabled={createdDevice !== null}
                onChange={() => toggleUnit(id)}
              />
              {label}
            </label>
            {createdDevice && (
              <div
                style={{ color: palette.textMuted, fontSize: 12, marginTop: 4 }}
              >
                {[t('Already created'), createdDevice.serialNumber]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            )}
            {!createdDevice && isSelected && (
              <input
                aria-label={`${t('Serial number')}: ${label}`}
                placeholder={t('Serial number (optional)')}
                value={serialNumbers[id] ?? ''}
                onChange={(event) => {
                  const { value } = event.target;

                  setSerialNumbers((current) => ({ ...current, [id]: value }));
                }}
                style={{ ...fieldStyle, marginTop: 4 }}
              />
            )}
          </div>
        );
      })}
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleConfirm}
        style={{
          background: palette.bar,
          border: 'none',
          borderRadius: 4,
          color: '#ffffff',
          cursor: isDisabled ? 'default' : 'pointer',
          fontFamily: 'inherit',
          fontSize: 13,
          fontWeight: 500,
          marginTop: 18,
          opacity: isDisabled ? 0.5 : 1,
          padding: '8px 12px',
        }}
      >
        {t('Confirm delivery')}
      </button>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: CONFIRM_DELIVERY_FRONT_COMPONENT_ID,
  name: 'confirm-delivery',
  description:
    'Records the delivery of a won deal and creates the delivered devices',
  component: ConfirmDelivery,
});
