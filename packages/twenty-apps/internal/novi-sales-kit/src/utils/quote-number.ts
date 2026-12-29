export const buildQuoteNumber = (
  prefix: string,
  sequenceNumber: number,
  date: Date,
): string =>
  `${prefix.replace(/\{YY\}/gi, String(date.getFullYear()).slice(-2))}${sequenceNumber}`;

const QUOTE_NAME_PREFIX = 'Angebot ';

export const buildQuoteName = (number: string): string =>
  `${QUOTE_NAME_PREFIX}${number}`;

export const getQuoteNumber = (quote: {
  name?: string | null;
}): string | undefined =>
  quote.name?.startsWith(QUOTE_NAME_PREFIX)
    ? quote.name.slice(QUOTE_NAME_PREFIX.length)
    : undefined;
