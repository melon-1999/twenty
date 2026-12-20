type ComputeLineItemTotalMicrosArgs = {
  quantity: number;
  unitPriceMicros: number;
  discountPercent: number;
};

export const computeLineItemTotalMicros = ({
  quantity,
  unitPriceMicros,
  discountPercent,
}: ComputeLineItemTotalMicrosArgs): number => {
  const boundedDiscountPercent = Math.min(Math.max(discountPercent, 0), 100);

  return Math.round(
    quantity * unitPriceMicros * (1 - boundedDiscountPercent / 100),
  );
};
