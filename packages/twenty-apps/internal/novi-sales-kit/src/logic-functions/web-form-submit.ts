import { defineLogicFunction } from 'twenty-sdk/define';
import { handleWebFormSubmit } from '../web-form/handle-web-form-request';

// Public link: <server>/s/form?form=<link name>
export default defineLogicFunction({
  universalIdentifier: '082866cd-8473-4879-83ad-f2440fc8fd7d',
  name: 'web-form-submit',
  description: 'Takes an entry from a public web form and creates a lead.',
  timeoutSeconds: 30,
  handler: handleWebFormSubmit,
  httpRouteTriggerSettings: {
    path: '/form',
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: ['accept-language', 'x-forwarded-for'],
  },
});
