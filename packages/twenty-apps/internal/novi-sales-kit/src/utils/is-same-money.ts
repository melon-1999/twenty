import { type Money, toMicros } from './money';

// An empty amount has no meaningful currency, so only its emptiness counts.
export const isSameMoney = (
  left: Money | null | undefined,
  right: Money | null | undefined,
): boolean => {
  const leftMicros = toMicros(left);

  return (
    leftMicros === toMicros(right) &&
    (leftMicros === null ||
      (left?.currencyCode || null) === (right?.currencyCode || null))
  );
};
