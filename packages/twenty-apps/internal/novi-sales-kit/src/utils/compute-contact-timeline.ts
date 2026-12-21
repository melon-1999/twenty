export const CONTACT_EVENT_KINDS = [
  'EMAIL',
  'MEETING',
  'DONE',
  'PLANNED',
  'NOTE',
] as const;

export type ContactEventKind = (typeof CONTACT_EVENT_KINDS)[number];

export type ContactEvent = {
  personId: string;
  at: string;
  kind: ContactEventKind;
  title: string;
};

export type ContactTimeline = {
  lastContactAtByPerson: Map<string, Date>;
  cellsByPerson: Map<string, ContactEvent[][]>;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Notes and planned tasks are no contact with the person.
export const isContactKind = (kind: ContactEventKind): boolean =>
  kind === 'EMAIL' || kind === 'MEETING' || kind === 'DONE';

export const startOfWeek = (date: Date): Date => {
  const start = startOfDay(date);
  const daysSinceMonday = (start.getDay() + 6) % 7;

  start.setDate(start.getDate() - daysSinceMonday);

  return start;
};

export const addWeeks = (date: Date, weekCount: number): Date => {
  const shifted = new Date(date);

  shifted.setDate(shifted.getDate() + weekCount * 7);

  return shifted;
};

// Calendar days, rounded for daylight saving changes.
export const daysBetween = (from: Date, to: Date): number =>
  Math.round(
    (startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_IN_MS,
  );

export const computeContactTimeline = (
  events: ContactEvent[],
  firstWeekStart: Date,
  weekCount: number,
  now: Date,
): ContactTimeline => {
  const lastContactAtByPerson = new Map<string, Date>();
  const cellsByPerson = new Map<string, ContactEvent[][]>();
  const windowStart = firstWeekStart.getTime();
  const windowEnd = addWeeks(firstWeekStart, weekCount).getTime();

  for (const event of events) {
    const at = new Date(event.at);

    if (Number.isNaN(at.getTime())) {
      continue;
    }

    if (isContactKind(event.kind) && at.getTime() <= now.getTime()) {
      const lastContactAt = lastContactAtByPerson.get(event.personId);

      if (!lastContactAt || at > lastContactAt) {
        lastContactAtByPerson.set(event.personId, at);
      }
    }

    if (at.getTime() < windowStart || at.getTime() >= windowEnd) {
      continue;
    }

    // Rounded: a daylight saving change makes a week an hour shorter or longer.
    const weekIndex = Math.round(
      (startOfWeek(at).getTime() - windowStart) / (7 * DAY_IN_MS),
    );
    const cells =
      cellsByPerson.get(event.personId) ??
      Array.from({ length: weekCount }, () => [] as ContactEvent[]);

    cells[weekIndex]?.push(event);
    cellsByPerson.set(event.personId, cells);
  }

  return { lastContactAtByPerson, cellsByPerson };
};
