export type CalendarDay = { year: number; month: number; day: number };

type HolidayRule = { regions: readonly string[] | 'ALL'; date: (year: number) => CalendarDay };

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const fixed =
  (month: number, day: number) =>
  (year: number): CalendarDay => ({ year, month, day });

// Anonymous Gregorian algorithm.
const easterSunday = (year: number): CalendarDay => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return { year, month, day };
};

const shift = (date: CalendarDay, days: number): CalendarDay => {
  const shifted = new Date(
    Date.UTC(date.year, date.month - 1, date.day) + days * DAY_IN_MS,
  );

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
};

const easterOffset = (days: number) => (year: number) =>
  shift(easterSunday(year), days);

// Wednesday before 23 November.
const repentanceDay = (year: number): CalendarDay => {
  const weekday = new Date(Date.UTC(year, 10, 22)).getUTCDay();

  return shift({ year, month: 11, day: 22 }, -((weekday + 4) % 7));
};

const HOLIDAY_RULES: HolidayRule[] = [
  { regions: 'ALL', date: fixed(1, 1) },
  { regions: ['BW', 'BY', 'ST'], date: fixed(1, 6) },
  { regions: ['BE', 'MV'], date: fixed(3, 8) },
  { regions: 'ALL', date: easterOffset(-2) },
  { regions: 'ALL', date: easterOffset(1) },
  { regions: 'ALL', date: fixed(5, 1) },
  { regions: 'ALL', date: easterOffset(39) },
  { regions: 'ALL', date: easterOffset(50) },
  { regions: ['BW', 'BY', 'HE', 'NW', 'RP', 'SL'], date: easterOffset(60) },
  { regions: ['SL'], date: fixed(8, 15) },
  { regions: ['TH'], date: fixed(9, 20) },
  { regions: 'ALL', date: fixed(10, 3) },
  {
    regions: ['BB', 'HB', 'HH', 'MV', 'NI', 'SN', 'ST', 'SH', 'TH'],
    date: fixed(10, 31),
  },
  { regions: ['BW', 'BY', 'NW', 'RP', 'SL'], date: fixed(11, 1) },
  { regions: ['SN'], date: repentanceDay },
  { regions: 'ALL', date: fixed(12, 25) },
  { regions: 'ALL', date: fixed(12, 26) },
];

export const toIsoDate = ({ year, month, day }: CalendarDay): string =>
  `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export const isPublicHoliday = (date: CalendarDay, region: string): boolean =>
  HOLIDAY_RULES.some(
    (rule) =>
      (rule.regions === 'ALL' || rule.regions.includes(region)) &&
      toIsoDate(rule.date(date.year)) === toIsoDate(date),
  );

export type DateRange = { from: string; to: string };

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const RANGE_SEPARATOR = /\s+(?:to|bis)\s+|\s*[–—]\s*/i;

// "2026-12-24, 2026-12-28 bis 2027-01-01"; unreadable entries are ignored.
export const parseBlockedDates = (text: string | null | undefined): DateRange[] =>
  (text ?? '')
    .split(/[,;\n]+/)
    .map((entry) => entry.trim())
    .flatMap((entry) => {
      const [from, to = from] = entry.split(RANGE_SEPARATOR).map((part) => part.trim());

      return from && ISO_DATE_PATTERN.test(from) && ISO_DATE_PATTERN.test(to)
        ? [from <= to ? { from, to } : { from: to, to: from }]
        : [];
    });

export const isBlockedDate = (date: CalendarDay, ranges: DateRange[]): boolean => {
  const isoDate = toIsoDate(date);

  return ranges.some((range) => range.from <= isoDate && isoDate <= range.to);
};
