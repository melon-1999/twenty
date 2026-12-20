import { type RecordClient } from '../utils/record-client';
import { type BookingPage, fetchBusyIntervals } from './booking-data';
import { computeFreeSlots, type SlotSettings } from './compute-free-slots';
import { getSlotSettings } from './get-slot-settings';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const loadFreeSlots = async (
  client: RecordClient,
  bookingPage: BookingPage,
  now: Date,
): Promise<{ settings: SlotSettings; slots: Date[] }> => {
  const settings = getSlotSettings(bookingPage);
  const busyIntervals = bookingPage.ownerId
    ? await fetchBusyIntervals(
        client,
        bookingPage.ownerId,
        now,
        new Date(now.getTime() + (settings.daysAhead + 2) * DAY_IN_MS),
      )
    : [];

  return {
    settings,
    slots: computeFreeSlots({ settings, busyIntervals, now }),
  };
};
