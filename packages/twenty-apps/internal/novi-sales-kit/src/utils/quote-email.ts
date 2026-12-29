import { type Money, toMicros } from './money';
import { getQuoteNumber } from './quote-number';

export type QuoteEmailTemplate = {
  id: string;
  name?: string | null;
  subject?: string | null;
  body?: string | null;
};

export type QuoteEmailSource = {
  name?: string | null;
  salutation?: string | null;
  deliveryTime?: string | null;
  validUntil?: string | null;
  netTotal?: Money | null;
  grossTotal?: Money | null;
  opportunity?: {
    name?: string | null;
    company?: { name?: string | null } | null;
    pointOfContact?: {
      name?: { firstName?: string | null; lastName?: string | null } | null;
    } | null;
  } | null;
};

const PREFERRED_TEMPLATE_NAMES = ['angebot senden', 'angebot'];

export const DEFAULT_QUOTE_EMAIL_SUBJECT = 'Angebot {{quoteNumber}}';

const DEFAULT_QUOTE_EMAIL_TEXT = `anbei erhalten Sie unser Angebot {{quoteNumber}} über {{grossTotal}} inklusive Mehrwertsteuer. Es ist gültig bis zum {{validUntil}}.

Bei Fragen melden Sie sich gern.

Viele Grüße`;

export const buildDefaultQuoteEmailBody = (
  quote: Pick<QuoteEmailSource, 'salutation'>,
): string =>
  `${quote.salutation?.trim() || 'Guten Tag,'}\n\n${DEFAULT_QUOTE_EMAIL_TEXT}`;

export const pickQuoteEmailTemplate = (
  templates: QuoteEmailTemplate[],
): QuoteEmailTemplate | undefined => {
  const normalize = ({ name }: QuoteEmailTemplate): string =>
    (name ?? '').trim().toLowerCase();

  for (const preferredName of PREFERRED_TEMPLATE_NAMES) {
    const exact = templates.find(
      (template) => normalize(template) === preferredName,
    );

    if (exact) {
      return exact;
    }
  }

  return templates.find((template) => normalize(template).includes('angebot'));
};

const formatAmount = (money: Money | null | undefined): string => {
  const micros = toMicros(money);

  return micros === null
    ? ''
    : (micros / 1_000_000).toLocaleString('de-DE', {
        style: 'currency',
        currency: money?.currencyCode || 'EUR',
      });
};

const formatDay = (isoDate: string | null | undefined): string =>
  isoDate ? isoDate.slice(0, 10).split('-').reverse().join('.') : '';

export const buildQuoteEmailValues = (
  quote: QuoteEmailSource,
): Record<string, string> => ({
  firstName: quote.opportunity?.pointOfContact?.name?.firstName ?? '',
  lastName: quote.opportunity?.pointOfContact?.name?.lastName ?? '',
  companyName: quote.opportunity?.company?.name ?? '',
  opportunityName: quote.opportunity?.name ?? '',
  quoteNumber: getQuoteNumber(quote) ?? quote.name ?? '',
  deliveryTime: quote.deliveryTime ?? '',
  netTotal: formatAmount(quote.netTotal),
  grossTotal: formatAmount(quote.grossTotal),
  validUntil: formatDay(quote.validUntil),
});
