export type Money = {
  amountMicros?: number | string | null;
  currencyCode?: string | null;
};

export const toMicros = (money: Money | null | undefined): number | null =>
  money?.amountMicros === null || money?.amountMicros === undefined
    ? null
    : Number(money.amountMicros);
