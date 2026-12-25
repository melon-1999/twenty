import { type RecordClient } from '../utils/record-client';
import { type BookingPage, fetchBusyIntervals } from './booking-data';
import {
  computeFreeSlots,
  MAX_DAYS_AHEAD,
  type SlotSettings,
} from './compute-free-slots';
import { getSlotSettings } from './get-slot-settings';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const loadFreeSlots = async (
  client: RecordClient,
  bookingPage: BookingPage,
  now: Date,
): Promise<{ settings: SlotSettings; slots: Date[] }> => {
  const settings = getSlotSettings(bookingPage);

  // Without an owner there is no calendar to check, so every time would look
  // free no matter how often it was booked.
  if (!bookingPage.ownerId) {
    return { settings, slots: [] };
  }

  const daysAhead = Math.min(settings.daysAhead, MAX_DAYS_AHEAD);
  const busyIntervals = await fetchBusyIntervals(
    client,
    bookingPage.ownerId,
    now,
    new Date(now.getTime() + (daysAhead + 2) * DAY_IN_MS),
  );

  return {
    settings,
    slots: computeFreeSlots({ settings, busyIntervals, now }),
  };
};
