import { isNonEmptyString } from '@sniptt/guards';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';

import { type EmailTemplatePlaceholderValues } from '@/activities/emails/templates/types/EmailTemplatePlaceholderValues';
import { type QuotePlaceholderSource } from '@/activities/emails/templates/types/QuotePlaceholderSource';
import { type FieldCurrencyValue } from '@/object-record/record-field/ui/types/FieldMetadata';

const QUOTE_NAME_PREFIX_PATTERN = /^Angebot\s+/i;

const formatTotal = (
  total: FieldCurrencyValue | null | undefined,
  locale: string,
): string =>
  isDefined(total?.amountMicros) && isNonEmptyString(total.currencyCode)
    ? new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: total.currencyCode,
      }).format(total.amountMicros / 1_000_000)
    : '';

export const getQuotePlaceholderValues = (
  quote: QuotePlaceholderSource,
  locale: string,
): EmailTemplatePlaceholderValues => ({
  quoteNumber: quote.name?.replace(QUOTE_NAME_PREFIX_PATTERN, '') ?? '',
  deliveryTime: quote.deliveryTime ?? '',
  netTotal: formatTotal(quote.netTotal, locale),
  grossTotal: formatTotal(quote.grossTotal, locale),
  validUntil: isNonEmptyString(quote.validUntil)
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeZone: doNotTranslate('UTC'),
      }).format(new Date(quote.validUntil))
    : '',
});
