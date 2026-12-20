import { DEAL_STATUS } from './opportunity-stages';

export type TimelineDeal = {
  id: string;
  name: string;
  closeDate: string | null;
  dealStatus: string | null;
  amountMicros: number;
  weightedMicros: number;
};

export type TimelineColumn = {
  key: string;
  kind: 'overdue' | 'month' | 'undated';
  monthStart: Date | null;
  deals: TimelineDeal[];
  openMicros: number;
  weightedMicros: number;
  wonMicros: number;
};

export const startOfMonth = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), 1);

export const addMonths = (date: Date, count: number): Date =>
  new Date(date.getFullYear(), date.getMonth() + count, 1);

// Keeps the day of the month and falls back to the last day where the
// target month is shorter.
export const shiftCloseDate = (closeDate: string, monthCount: number): string => {
  const date = new Date(closeDate);
  const target = new Date(date);

  target.setDate(1);
  target.setMonth(target.getMonth() + monthCount);

  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();

  target.setDate(Math.min(date.getDate(), lastDay));

  return target.toISOString();
};

const buildColumn = (
  key: string,
  kind: TimelineColumn['kind'],
  monthStart: Date | null,
  deals: TimelineDeal[],
): TimelineColumn => {
  const openDeals = deals.filter((deal) => deal.dealStatus !== DEAL_STATUS.WON);
  const sum = (items: TimelineDeal[], pick: (deal: TimelineDeal) => number) =>
    items.reduce((total, deal) => total + pick(deal), 0);

  return {
    key,
    kind,
    monthStart,
    deals: [...deals].sort((a, b) => b.amountMicros - a.amountMicros),
    openMicros: sum(openDeals, (deal) => deal.amountMicros),
    weightedMicros: sum(openDeals, (deal) => deal.weightedMicros),
    wonMicros: sum(
      deals.filter((deal) => deal.dealStatus === DEAL_STATUS.WON),
      (deal) => deal.amountMicros,
    ),
  };
};

// Open deals that should have closed before the current month stay visible
// in their own column whatever months are shown; won deals only count in
// the month they closed.
export const computeForecastTimeline = (
  deals: TimelineDeal[],
  firstMonth: Date,
  monthCount: number,
  now: Date,
): TimelineColumn[] => {
  const currentMonth = startOfMonth(now).getTime();
  const relevantDeals = deals.filter(
    (deal) => deal.dealStatus !== DEAL_STATUS.LOST,
  );
  const isOpen = (deal: TimelineDeal) => deal.dealStatus !== DEAL_STATUS.WON;
  const monthOf = (deal: TimelineDeal) =>
    deal.closeDate === null
      ? null
      : startOfMonth(new Date(deal.closeDate)).getTime();
  const isOverdue = (deal: TimelineDeal) => {
    const month = monthOf(deal);

    return isOpen(deal) && month !== null && month < currentMonth;
  };
  const months = Array.from({ length: monthCount }, (_, index) =>
    addMonths(firstMonth, index),
  );

  return [
    buildColumn('overdue', 'overdue', null, relevantDeals.filter(isOverdue)),
    ...months.map((monthStart) =>
      buildColumn(
        monthStart.toISOString(),
        'month',
        monthStart,
        relevantDeals.filter(
          (deal) =>
            monthOf(deal) === monthStart.getTime() && !isOverdue(deal),
        ),
      ),
    ),
    buildColumn(
      'undated',
      'undated',
      null,
      relevantDeals.filter((deal) => isOpen(deal) && deal.closeDate === null),
    ),
  ];
};
