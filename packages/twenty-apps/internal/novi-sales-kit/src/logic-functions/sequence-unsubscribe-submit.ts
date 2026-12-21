import { defineLogicFunction } from 'twenty-sdk/define';
import { handleUnsubscribeSubmit } from '../sequence-unsubscribe/handle-unsubscribe-request';
import { SEQUENCE_UNSUBSCRIBE_PATH } from '../utils/sequence-unsubscribe';

export default defineLogicFunction({
  universalIdentifier: 'c542e9bb-c7a4-4a77-8fcc-b55dc0e170c0',
  name: 'sequence-unsubscribe-submit',
  description:
    'Stops all sequences for the person and marks them as not wanting sequence emails.',
  timeoutSeconds: 30,
  handler: handleUnsubscribeSubmit,
  httpRouteTriggerSettings: {
    path: SEQUENCE_UNSUBSCRIBE_PATH,
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
