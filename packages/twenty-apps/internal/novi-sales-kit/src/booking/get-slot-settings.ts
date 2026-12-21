import { type BookingPage } from './booking-data';
import { DEFAULT_HOLIDAY_REGION } from '../objects/booking-page.object';
import { type SlotSettings } from './compute-free-slots';
import { parseBlockedDates } from './public-holidays';
import { isValidTimeZone } from './zoned-time';

const FALLBACK_TIME_ZONE = 'Europe/Berlin';

export const getSlotSettings = (bookingPage: BookingPage): SlotSettings => ({
  durationMinutes: bookingPage.durationMinutes ?? 30,
  dayStartHour: bookingPage.dayStartHour ?? 9,
  dayEndHour: bookingPage.dayEndHour ?? 17,
  minNoticeHours: bookingPage.minNoticeHours ?? 12,
  daysAhead: bookingPage.daysAhead ?? 14,
  timeZone:
    bookingPage.timeZone && isValidTimeZone(bookingPage.timeZone)
      ? bookingPage.timeZone
      : FALLBACK_TIME_ZONE,
  bufferMinutes: bookingPage.bufferMinutes ?? 0,
  holidayRegion: bookingPage.holidayRegion ?? DEFAULT_HOLIDAY_REGION,
  blockedDates: parseBlockedDates(bookingPage.blockedDates),
});
