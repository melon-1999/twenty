export const formatMoney = (
  amountMicros: number,
  currencyCode: string,
  locale: string,
): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(amountMicros / 1_000_000);
