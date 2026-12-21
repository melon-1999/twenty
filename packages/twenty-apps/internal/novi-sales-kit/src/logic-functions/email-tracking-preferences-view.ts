import { defineLogicFunction } from 'twenty-sdk/define';
import { handleTrackingPreferencesView } from '../email-tracking/handle-tracking-request';
import { TRACKING_PREFERENCES_PATH } from '../utils/email-tracking';

export default defineLogicFunction({
  universalIdentifier: '113b8226-4aee-43c9-8edd-338b0e69bc47',
  name: 'email-tracking-preferences-view',
  description: 'Shows the recipient what sequence emails may measure for them.',
  timeoutSeconds: 30,
  handler: handleTrackingPreferencesView,
  httpRouteTriggerSettings: {
    path: TRACKING_PREFERENCES_PATH,
    httpMethod: 'GET',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
