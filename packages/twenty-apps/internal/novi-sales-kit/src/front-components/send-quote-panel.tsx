import { useEffect, useState } from 'react';
import {
  enqueueSnackbar,
  useColorScheme,
  useTranslate,
} from 'twenty-sdk/front-component';
import {
  buildDefaultQuoteEmailBody,
  buildQuoteEmailValues,
  DEFAULT_QUOTE_EMAIL_SUBJECT,
  pickQuoteEmailTemplate,
  type QuoteEmailTemplate,
} from '../utils/quote-email';
import { resolvePlaceholders } from '../utils/resolve-placeholders';
import { requestQuoteReprint } from './create-quote-data';
import { fetchMyConnectedAccountId } from './sales-inbox-data';
import {
  fetchQuoteToSend,
  isQuotePdfReady,
  markQuoteAsSent,
  openQuoteEmail,
  type QuoteToSend,
} from './send-quote-data';
import { getWidgetPalette } from './widget-palette';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; quote: QuoteToSend; templates: QuoteEmailTemplate[] };

const buildEmail = (
  quote: QuoteToSend,
  template: QuoteEmailTemplate | undefined,
): { subject: string; body: string } => {
  const values = buildQuoteEmailValues(quote);

  return {
    subject: resolvePlaceholders(
      template?.subject || DEFAULT_QUOTE_EMAIL_SUBJECT,
      values,
    ),
    body: resolvePlaceholders(
      template?.body || buildDefaultQuoteEmailBody(quote),
      values,
    ),
  };
};

export const SendQuotePanel = ({ quoteId }: { quoteId: string }) => {
  const { t } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [templateId, setTemplateId] = useState('');
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    // Changed line items do not print a draft again, so its PDF may be old.
    requestQuoteReprint(quoteId)
      .then(() => (isCancelled ? undefined : fetchQuoteToSend(quoteId)))
      .then((loaded) => {
        if (isCancelled) {
          return;
        }

        if (!loaded) {
          setState({ status: 'error' });

          return;
        }

        const { quote, templates } = loaded;
        const template = pickQuoteEmailTemplate(templates);
        const email = buildEmail(quote, template);

        setTemplateId(template?.id ?? '');
        setTo(quote.opportunity?.pointOfContact?.emails?.primaryEmail ?? '');
        setSubject(email.subject);
        setBody(email.body);
        setState({ status: 'loaded', quote, templates });
      })
      .catch(() => {
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [quoteId]);

  const messageStyle = { color: palette.textMuted, fontSize: 13, padding: 16 };

  if (state.status === 'error') {
    return <div style={messageStyle}>{t('Could not load the quote')}</div>;
  }

  if (state.status === 'loading') {
    return <div style={messageStyle}>{t('Loading')}</div>;
  }

  const { quote, templates } = state;
  const file = quote.file?.[0];
  const isPdfReady = isQuotePdfReady(quote);
  const isDisabled = isSending || !isPdfReady || to.trim() === '';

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

  const handleTemplateChange = (nextTemplateId: string) => {
    const email = buildEmail(
      quote,
      templates.find(({ id }) => id === nextTemplateId),
    );

    setTemplateId(nextTemplateId);
    setSubject(email.subject);
    setBody(email.body);
  };

  const handleSend = async () => {
    setIsSending(true);

    let isMarkedAsSent = false;

    try {
      const connectedAccountId = await fetchMyConnectedAccountId();

      if (!connectedAccountId) {
        await enqueueSnackbar({
          message: t('Connect a mailbox first'),
          variant: 'error',
        });

        return;
      }

      const latest = await fetchQuoteToSend(quote.id);

      if (!latest || !isQuotePdfReady(latest.quote)) {
        if (latest) {
          setState({ status: 'loaded', quote: latest.quote, templates });
        }

        await enqueueSnackbar({
          message: t('The quote has no finished PDF yet'),
          variant: 'error',
        });

        return;
      }

      // Opening the email replaces this panel, so nothing after it is sure
      // to run.
      await markQuoteAsSent(quote.id);
      isMarkedAsSent = true;
      await openQuoteEmail({
        connectedAccountId,
        to: to.trim(),
        subject,
        body,
        file: latest.quote.file?.[0],
        opportunityId: latest.quote.opportunity?.id,
      });
    } catch {
      await enqueueSnackbar({
        message: isMarkedAsSent
          ? t('The quote is marked as sent, but the email could not be opened')
          : t('The quote could not be sent'),
        variant: 'error',
      });
    } finally {
      setIsSending(false);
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
      {quote.hint && (
        <div style={{ color: palette.warning, marginBottom: 14 }}>
          {quote.hint}
        </div>
      )}
      {!isPdfReady && (
        <div style={{ color: palette.warning, marginBottom: 14 }}>
          {t('The quote has no finished PDF yet')}
        </div>
      )}
      {templates.length > 0 && (
        <>
          <label
            style={{ ...labelStyle, marginTop: 0 }}
            htmlFor="send-quote-template"
          >
            {t('Email template')}
          </label>
          <select
            id="send-quote-template"
            value={templateId}
            onChange={(event) => handleTemplateChange(event.target.value)}
            style={fieldStyle}
          >
            <option value="">{t('Standard text')}</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name || template.id}
              </option>
            ))}
          </select>
        </>
      )}
      <label style={labelStyle} htmlFor="send-quote-to">
        {t('Recipient')}
      </label>
      <input
        id="send-quote-to"
        type="email"
        value={to}
        onChange={(event) => setTo(event.target.value)}
        style={fieldStyle}
      />
      <label style={labelStyle} htmlFor="send-quote-subject">
        {t('Subject')}
      </label>
      <input
        id="send-quote-subject"
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        style={fieldStyle}
      />
      <label style={labelStyle} htmlFor="send-quote-body">
        {t('Text')}
      </label>
      <textarea
        id="send-quote-body"
        rows={12}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        style={{ ...fieldStyle, resize: 'vertical' }}
      />
      {file?.url && (
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          style={{ color: palette.bar, display: 'block', marginTop: 14 }}
        >
          {file.label || t('Open PDF')}
        </a>
      )}
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleSend}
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
        {t('Open email and mark as sent')}
      </button>
    </div>
  );
};
