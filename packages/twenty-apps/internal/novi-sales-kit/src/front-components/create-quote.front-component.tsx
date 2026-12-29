import { useEffect, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  closeSidePanel,
  enqueueSnackbar,
  navigate,
  useColorScheme,
  useRecordId,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import {
  createQuote,
  fetchQuoteDraft,
  type QuoteDraft,
  waitForQuotePdf,
} from './create-quote-data';
import { SendQuotePanel } from './send-quote-panel';
import { getWidgetPalette } from './widget-palette';

export const CREATE_QUOTE_FRONT_COMPONENT_ID =
  'd157b03b-e20e-4242-bb58-1b900ab70c01';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; draft: QuoteDraft };

const CreateQuote = () => {
  const { t } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const selectedRecordIds = useSelectedRecordIds();
  const pageRecordId = useRecordId();
  const recordId = selectedRecordIds[0] ?? pageRecordId;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [recipient, setRecipient] = useState('');
  const [salutation, setSalutation] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [createdQuoteId, setCreatedQuoteId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!recordId) {
      return;
    }

    let isCancelled = false;

    fetchQuoteDraft(recordId)
      .then((draft) => {
        if (isCancelled) {
          return;
        }

        setState(draft ? { status: 'loaded', draft } : { status: 'error' });
        setRecipient(draft?.recipient ?? '');
        setSalutation(draft?.salutation ?? '');
        setTemplateId(draft?.templates[0]?.id ?? '');
        setDeliveryTime(draft?.templates[0]?.deliveryTime ?? '');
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

  if (createdQuoteId && isSending) {
    return <SendQuotePanel quoteId={createdQuoteId} />;
  }

  const { hasLineItems, templates } = state.draft;

  if (!hasLineItems) {
    return (
      <div style={messageStyle}>
        {t('Add line items to the deal first, the quote is made from them')}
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
  const isDisabled = isSaving || recipient.trim() === '';
  const buttonStyle = {
    background: palette.bar,
    border: `1px solid ${palette.bar}`,
    borderRadius: 4,
    color: '#ffffff',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 13,
    fontWeight: 500,
    padding: '8px 12px',
  };
  const containerStyle = {
    color: palette.text,
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: 13,
    padding: 16,
  };

  const handleTemplateChange = (nextTemplateId: string) => {
    const deliveryTimeOf = (id: string) =>
      templates.find((template) => template.id === id)?.deliveryTime ?? '';

    // A delivery time typed by hand stays.
    if (deliveryTime === deliveryTimeOf(templateId)) {
      setDeliveryTime(deliveryTimeOf(nextTemplateId));
    }

    setTemplateId(nextTemplateId);
  };

  const handleOpen = async (quoteId: string) => {
    await closeSidePanel();
    await navigate(AppPath.RecordShowPage, {
      objectNameSingular: 'quote',
      objectRecordId: quoteId,
    });
  };

  const handleCreate = async () => {
    setIsSaving(true);

    try {
      const quoteId = await createQuote(recordId, {
        recipient,
        salutation,
        deliveryTime,
        deliveryAddress: deliveryAddress.trim(),
        templateId,
      });

      if (!quoteId) {
        throw new Error('The quote was not created');
      }

      const { isPrinted, hint } = await waitForQuotePdf(quoteId);

      await enqueueSnackbar({
        message:
          hint ||
          (isPrinted
            ? t('Quote created')
            : t('The PDF takes longer than usual and appears on the quote')),
        variant: isPrinted && hint === '' ? 'success' : 'warning',
      });
      setCreatedQuoteId(quoteId);
    } catch {
      setIsSaving(false);
      await enqueueSnackbar({
        message: t('The quote could not be created'),
        variant: 'error',
      });
    }
  };

  if (createdQuoteId) {
    return (
      <div style={containerStyle}>
        <div>{t('The quote is saved on the deal')}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button
            type="button"
            onClick={() => setIsSending(true)}
            style={buttonStyle}
          >
            {t('Send quote')}
          </button>
          <button
            type="button"
            onClick={() => handleOpen(createdQuoteId)}
            style={{
              ...buttonStyle,
              background: 'transparent',
              borderColor: palette.border,
              color: palette.text,
            }}
          >
            {t('Open quote')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {templates.length === 0 && (
        <div style={{ color: palette.warning, marginBottom: 14 }}>
          {t('There is no quote template yet, so the letterhead stays empty')}
        </div>
      )}
      {templates.length > 1 && (
        <>
          <label
            style={{ ...labelStyle, marginTop: 0 }}
            htmlFor="quote-template"
          >
            {t('Quote template')}
          </label>
          <select
            id="quote-template"
            value={templateId}
            onChange={(event) => handleTemplateChange(event.target.value)}
            style={fieldStyle}
          >
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name || template.id}
              </option>
            ))}
          </select>
        </>
      )}
      <label style={labelStyle} htmlFor="quote-recipient">
        {t('Recipient')}
      </label>
      <textarea
        id="quote-recipient"
        rows={5}
        value={recipient}
        onChange={(event) => setRecipient(event.target.value)}
        style={{ ...fieldStyle, resize: 'vertical' }}
      />
      <label style={labelStyle} htmlFor="quote-delivery-address">
        {t('Delivery address, if it differs')}
      </label>
      <textarea
        id="quote-delivery-address"
        rows={3}
        value={deliveryAddress}
        onChange={(event) => setDeliveryAddress(event.target.value)}
        style={{ ...fieldStyle, resize: 'vertical' }}
      />
      <label style={labelStyle} htmlFor="quote-salutation">
        {t('Salutation')}
      </label>
      <input
        id="quote-salutation"
        value={salutation}
        onChange={(event) => setSalutation(event.target.value)}
        style={fieldStyle}
      />
      <label style={labelStyle} htmlFor="quote-delivery-time">
        {t('Delivery time')}
      </label>
      <input
        id="quote-delivery-time"
        value={deliveryTime}
        onChange={(event) => setDeliveryTime(event.target.value)}
        style={fieldStyle}
      />
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleCreate}
        style={{
          ...buttonStyle,
          cursor: isDisabled ? 'default' : 'pointer',
          marginTop: 18,
          opacity: isDisabled ? 0.5 : 1,
        }}
      >
        {isSaving ? t('Creating the PDF…') : t('Create quote')}
      </button>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: CREATE_QUOTE_FRONT_COMPONENT_ID,
  name: 'create-quote',
  description: 'Creates a quote with a PDF from the line items of a deal',
  component: CreateQuote,
});
