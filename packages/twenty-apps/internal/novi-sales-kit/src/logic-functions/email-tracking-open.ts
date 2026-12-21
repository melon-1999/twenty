import { defineLogicFunction } from 'twenty-sdk/define';
import { handleTrackingOpen } from '../email-tracking/handle-tracking-request';
import { TRACKING_OPEN_PATH } from '../utils/email-tracking';

export default defineLogicFunction({
  universalIdentifier: '30cbd687-d0ee-4fd0-a755-188a13d90eb4',
  name: 'email-tracking-open',
  description:
    'Serves the tracking pixel of a sequence email and counts the open when the person allows it.',
  timeoutSeconds: 30,
  handler: handleTrackingOpen,
  httpRouteTriggerSettings: {
    path: TRACKING_OPEN_PATH,
    httpMethod: 'GET',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
