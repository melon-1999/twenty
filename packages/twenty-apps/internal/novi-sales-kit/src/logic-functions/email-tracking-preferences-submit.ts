import { defineLogicFunction } from 'twenty-sdk/define';
import { handleTrackingPreferencesSubmit } from '../email-tracking/handle-tracking-request';
import { TRACKING_PREFERENCES_PATH } from '../utils/email-tracking';

export default defineLogicFunction({
  universalIdentifier: '98c6a0d1-db9c-47c5-b0cb-e28ebc0fb963',
  name: 'email-tracking-preferences-submit',
  description: 'Saves what sequence emails may measure for the recipient.',
  timeoutSeconds: 30,
  handler: handleTrackingPreferencesSubmit,
  httpRouteTriggerSettings: {
    path: TRACKING_PREFERENCES_PATH,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
