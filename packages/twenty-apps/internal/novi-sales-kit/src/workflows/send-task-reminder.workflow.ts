import { defineWorkflow } from 'twenty-sdk/define';
import { REMINDER_EMAIL_UNIVERSAL_IDENTIFIER } from '../objects/reminder-email.object';

const SEND_EMAIL_STEP_ID = '840501c8-3db9-4c47-b5a8-26d385499507';

// Same body handling as "Sequenz-E-Mail senden".
const BODY_FROM_RECORD = JSON.stringify({
  type: 'doc',
  attrs: { schemaVersion: 1 },
  content: [
    {
      type: 'htmlDocument',
      attrs: { html: '{{trigger.properties.after.bodyDocument}}' },
    },
  ],
});

export default defineWorkflow({
  universalIdentifier: '022ead7f-e664-4e19-be64-196583e11361',
  name: 'Aufgaben-Erinnerung senden',
  version: {
    trigger: {
      universalIdentifier: '68dfeba2-df0c-4fa2-af16-8f660e30b8c9',
      name: 'Erinnerungs-E-Mail angelegt',
      type: 'DATABASE_EVENT',
      settings: {
        objectUniversalIdentifier: REMINDER_EMAIL_UNIVERSAL_IDENTIFIER,
        action: 'created',
      },
      nextStepIds: [SEND_EMAIL_STEP_ID],
    },
    steps: [
      {
        universalIdentifier: SEND_EMAIL_STEP_ID,
        name: 'E-Mail senden',
        type: 'SEND_EMAIL',
        input: {
          connectedAccountId:
            '{{trigger.properties.after.senderWorkspaceMemberId}}',
          recipients: { to: '{{trigger.properties.after.recipient}}' },
          subject: '{{trigger.properties.after.subject}}',
          body: BODY_FROM_RECORD,
        },
        nextStepIds: [],
      },
    ],
  },
});
