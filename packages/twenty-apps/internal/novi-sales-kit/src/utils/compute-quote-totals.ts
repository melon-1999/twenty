export type QuoteTotalsLine = { netMicros: number; taxPercent: number };

export type QuoteTaxLine = { taxPercent: number; taxMicros: number };

export type QuoteTotals = {
  netMicros: number;
  taxLines: QuoteTaxLine[];
  taxMicros: number;
  grossMicros: number;
};

const MICROS_PER_CENT = 10_000;

// The PDF shows whole cents, so every amount is rounded before it is added:
// otherwise the printed lines do not add up to the printed total.
export const roundToCentMicros = (micros: number): number =>
  Math.round(micros / MICROS_PER_CENT) * MICROS_PER_CENT;

export const computeQuoteTotals = (lines: QuoteTotalsLine[]): QuoteTotals => {
  const netByTaxPercent = new Map<number, number>();

  for (const line of lines) {
    netByTaxPercent.set(
      line.taxPercent,
      (netByTaxPercent.get(line.taxPercent) ?? 0) +
        roundToCentMicros(line.netMicros),
    );
  }

  const taxLines = [...netByTaxPercent]
    .sort(([left], [right]) => right - left)
    .map(([taxPercent, netMicros]) => ({
      taxPercent,
      taxMicros: roundToCentMicros((netMicros * taxPercent) / 100),
    }));
  const netMicros = [...netByTaxPercent.values()].reduce(
    (sum, value) => sum + value,
    0,
  );
  const taxMicros = taxLines.reduce((sum, line) => sum + line.taxMicros, 0);

  return { netMicros, taxLines, taxMicros, grossMicros: netMicros + taxMicros };
};
