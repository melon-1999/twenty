import { defineLogicFunction } from 'twenty-sdk/define';
import { handleUnsubscribeView } from '../sequence-unsubscribe/handle-unsubscribe-request';
import { SEQUENCE_UNSUBSCRIBE_PATH } from '../utils/sequence-unsubscribe';

export default defineLogicFunction({
  universalIdentifier: 'cfc6e94c-0b64-494c-adf9-cd2ee737ef01',
  name: 'sequence-unsubscribe-view',
  description: 'Asks the recipient of a sequence email to confirm the opt-out.',
  timeoutSeconds: 30,
  handler: handleUnsubscribeView,
  httpRouteTriggerSettings: {
    path: SEQUENCE_UNSUBSCRIBE_PATH,
    httpMethod: 'GET',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
