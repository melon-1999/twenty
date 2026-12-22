export const buildQuoteNumber = (
  prefix: string,
  sequenceNumber: number,
  date: Date,
): string =>
  `${prefix.replace(/\{YY\}/gi, String(date.getFullYear()).slice(-2))}${sequenceNumber}`;
