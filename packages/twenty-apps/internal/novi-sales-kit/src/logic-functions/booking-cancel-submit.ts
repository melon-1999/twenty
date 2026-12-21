import { defineLogicFunction } from 'twenty-sdk/define';
import { handleBookingCancelSubmit } from '../booking/handle-booking-cancel';
import { BOOKING_CANCEL_PATH } from '../booking/create-booking';

export default defineLogicFunction({
  universalIdentifier: '7f3dac82-c42c-4e1b-9dd2-f12b1a0aa283',
  name: 'booking-cancel-submit',
  description:
    'Cancels a booking for the guest, frees the time and tells the owner with a task.',
  timeoutSeconds: 30,
  handler: handleBookingCancelSubmit,
  httpRouteTriggerSettings: {
    path: BOOKING_CANCEL_PATH,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
