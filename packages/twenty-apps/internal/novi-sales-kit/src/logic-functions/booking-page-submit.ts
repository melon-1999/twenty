import { defineLogicFunction } from 'twenty-sdk/define';
import { handleBookingSubmit } from '../booking/handle-booking-request';

// Public link: <server>/s/book?page=<link name>
export default defineLogicFunction({
  universalIdentifier: '2284f789-e3bb-49d8-8e07-c0e9d8ce6774',
  name: 'booking-page-submit',
  description: 'Takes a booking from the public booking page.',
  timeoutSeconds: 30,
  handler: handleBookingSubmit,
  httpRouteTriggerSettings: {
    path: '/book',
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language', 'x-forwarded-for'],
  },
});
