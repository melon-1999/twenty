import { defineLogicFunction } from 'twenty-sdk/define';
import { handleTrackingClick } from '../email-tracking/handle-tracking-request';
import { TRACKING_CLICK_PATH } from '../utils/email-tracking';

export default defineLogicFunction({
  universalIdentifier: 'eb81c69d-5ab2-4957-8d96-3f42797d6812',
  name: 'email-tracking-click',
  description:
    'Counts a link click in a sequence email when the person allows it and forwards to the link.',
  timeoutSeconds: 30,
  handler: handleTrackingClick,
  httpRouteTriggerSettings: {
    path: TRACKING_CLICK_PATH,
    httpMethod: 'GET',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
