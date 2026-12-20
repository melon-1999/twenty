import { getZonedParts, zonedTimeToUtc } from './zoned-time';

const MINUTE_IN_MS = 60 * 1000;
const SATURDAY = 6;
const SUNDAY = 0;
const MAX_DAYS_AHEAD = 60;

export type BusyInterval = { startsAt: Date; endsAt: Date };

export type SlotSettings = {
  durationMinutes: number;
  dayStartHour: number;
  dayEndHour: number;
  minNoticeHours: number;
  daysAhead: number;
  timeZone: string;
};

export const computeFreeSlots = ({
  settings,
  busyIntervals,
  now,
}: {
  settings: SlotSettings;
  busyIntervals: BusyInterval[];
  now: Date;
}): Date[] => {
  const durationMs = settings.durationMinutes * MINUTE_IN_MS;

  if (durationMs <= 0 || settings.dayEndHour <= settings.dayStartHour) {
    return [];
  }

  const earliestStart = now.getTime() + settings.minNoticeHours * 60 * MINUTE_IN_MS;
  const today = getZonedParts(now, settings.timeZone);
  const slots: Date[] = [];

  for (
    let dayOffset = 0;
    dayOffset <= Math.min(settings.daysAhead, MAX_DAYS_AHEAD);
    dayOffset++
  ) {
    // Noon keeps the calendar day stable across DST changes.
    const localDay = getZonedParts(
      zonedTimeToUtc(
        { year: today.year, month: today.month, day: today.day + dayOffset, hour: 12, minute: 0 },
        settings.timeZone,
      ),
      settings.timeZone,
    );

    if (localDay.weekday === SATURDAY || localDay.weekday === SUNDAY) {
      continue;
    }

    const dayEnd = zonedTimeToUtc(
      { ...localDay, hour: settings.dayEndHour, minute: 0 },
      settings.timeZone,
    ).getTime();
    let slotStart = zonedTimeToUtc(
      { ...localDay, hour: settings.dayStartHour, minute: 0 },
      settings.timeZone,
    ).getTime();

    for (; slotStart + durationMs <= dayEnd; slotStart += durationMs) {
      const slotEnd = slotStart + durationMs;
      const isBusy = busyIntervals.some(
        (interval) =>
          interval.startsAt.getTime() < slotEnd &&
          interval.endsAt.getTime() > slotStart,
      );

      if (slotStart >= earliestStart && !isBusy) {
        slots.push(new Date(slotStart));
      }
    }
  }

  return slots;
};
