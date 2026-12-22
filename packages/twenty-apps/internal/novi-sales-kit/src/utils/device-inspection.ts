export type DeviceSnapshot = {
  name?: string | null;
  serialNumber?: string | null;
  productId?: string | null;
  purchaseDate?: string | null;
  lastInspectionDate?: string | null;
  inspectionIntervalMonths?: number | null;
  nextInspectionDate?: string | null;
  deletedAt?: string | null;
};

const toIsoDay = (value: string | null | undefined): string =>
  (value ?? '').slice(0, 10);

// Counts in calendar months: 31 January plus one month is the last day of
// February, not a day in March.
export const addMonths = (isoDate: string, months: number): string => {
  const [year, month, day] = toIsoDay(isoDate).split('-').map(Number);
  const lastDayOfTargetMonth = new Date(
    Date.UTC(year, month - 1 + months + 1, 0),
  ).getUTCDate();

  return new Date(
    Date.UTC(year, month - 1 + months, Math.min(day, lastDayOfTargetMonth)),
  )
    .toISOString()
    .slice(0, 10);
};

export const computeNextInspectionDate = (
  device: DeviceSnapshot,
): string | undefined => {
  const startDate = device.lastInspectionDate ?? device.purchaseDate;
  const months = device.inspectionIntervalMonths ?? 0;

  return startDate && months > 0 ? addMonths(startDate, months) : undefined;
};

// A next inspection typed by hand stays until one of its inputs changes.
export const planNextInspectionDate = (
  before: DeviceSnapshot | undefined,
  after: DeviceSnapshot,
): string | undefined => {
  const isTypedByHand = before
    ? toIsoDay(before.nextInspectionDate) !== toIsoDay(after.nextInspectionDate)
    : toIsoDay(after.nextInspectionDate) !== '';
  const haveInputsChanged =
    before === undefined ||
    toIsoDay(before.lastInspectionDate) !==
      toIsoDay(after.lastInspectionDate) ||
    toIsoDay(before.purchaseDate) !== toIsoDay(after.purchaseDate) ||
    (before.inspectionIntervalMonths ?? 0) !==
      (after.inspectionIntervalMonths ?? 0);

  if (isTypedByHand || !haveInputsChanged) {
    return undefined;
  }

  const nextInspectionDate = computeNextInspectionDate(after);

  return nextInspectionDate === toIsoDay(after.nextInspectionDate)
    ? undefined
    : nextInspectionDate;
};

export const buildDeviceName = (
  productName: string | null | undefined,
  serialNumber: string | null | undefined,
): string =>
  [productName?.trim(), serialNumber?.trim()].filter(Boolean).join(' · ');
