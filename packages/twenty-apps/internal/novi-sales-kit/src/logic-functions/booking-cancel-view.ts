import { defineLogicFunction } from 'twenty-sdk/define';
import { handleBookingCancelView } from '../booking/handle-booking-cancel';
import { BOOKING_CANCEL_PATH } from '../booking/create-booking';

export default defineLogicFunction({
  universalIdentifier: '58f835a7-fef0-4a1b-8290-1481269eecb7',
  name: 'booking-cancel-view',
  description: 'Asks the guest to confirm the cancellation of a booking.',
  timeoutSeconds: 30,
  handler: handleBookingCancelView,
  httpRouteTriggerSettings: {
    path: BOOKING_CANCEL_PATH,
    httpMethod: 'GET',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
