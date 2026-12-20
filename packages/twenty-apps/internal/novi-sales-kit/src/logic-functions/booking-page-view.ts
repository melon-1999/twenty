import { defineLogicFunction } from 'twenty-sdk/define';
import { handleBookingPageView } from '../booking/handle-booking-request';

// Public link: <server>/s/book?page=<link name>
export default defineLogicFunction({
  universalIdentifier: '25f44bc6-71a4-4c7a-aa6a-f497e1dc4d40',
  name: 'booking-page-view',
  description: 'Serves the public booking page with the free times.',
  timeoutSeconds: 30,
  handler: handleBookingPageView,
  httpRouteTriggerSettings: {
    path: '/book',
    httpMethod: 'GET',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
