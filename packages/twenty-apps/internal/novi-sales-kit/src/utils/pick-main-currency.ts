import { type Money } from './money';

// Amounts are not converted, so the widgets count the currency most
// records use and leave the others out.
export const pickMainCurrency = (
  amounts: (Money | null | undefined)[],
  fallbackCurrency: string,
): string => {
  const countByCurrency = new Map<string, number>();

  for (const amount of amounts) {
    if (amount?.currencyCode) {
      countByCurrency.set(
        amount.currencyCode,
        (countByCurrency.get(amount.currencyCode) ?? 0) + 1,
      );
    }
  }

  return (
    [...countByCurrency.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ??
    fallbackCurrency
  );
};
