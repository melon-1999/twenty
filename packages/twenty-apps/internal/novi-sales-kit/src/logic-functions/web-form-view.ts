import { defineLogicFunction } from 'twenty-sdk/define';
import { handleWebFormView } from '../web-form/handle-web-form-request';

// Public link: <server>/s/form?form=<link name>
export default defineLogicFunction({
  universalIdentifier: '382f90ec-8648-4cb1-856f-eb9f0c2f9b5b',
  name: 'web-form-view',
  description: 'Serves a public web form.',
  timeoutSeconds: 30,
  handler: handleWebFormView,
  httpRouteTriggerSettings: {
    path: '/form',
    httpMethod: 'GET',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language'],
  },
});
