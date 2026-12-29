import { defineFrontComponent } from 'twenty-sdk/define';
import {
  useRecordId,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { SendQuotePanel } from './send-quote-panel';

export const SEND_QUOTE_FRONT_COMPONENT_ID =
  '8b2e77c2-0969-49ec-bbd7-9a470b0ba789';

const SendQuote = () => {
  const { t } = useTranslate();
  const selectedRecordIds = useSelectedRecordIds();
  const pageRecordId = useRecordId();
  const recordId = selectedRecordIds[0] ?? pageRecordId;

  return recordId ? (
    <SendQuotePanel key={recordId} quoteId={recordId} />
  ) : (
    <div style={{ fontSize: 13, padding: 16 }}>
      {t('Could not load the quote')}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: SEND_QUOTE_FRONT_COMPONENT_ID,
  name: 'send-quote',
  description: 'Opens an email with a quote and marks the quote as sent',
  component: SendQuote,
});
