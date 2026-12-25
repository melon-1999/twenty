import { defineWorkflow } from 'twenty-sdk/define';
import { RECORD_SEQUENCE_SEND_RESULT_UNIVERSAL_IDENTIFIER } from '../logic-functions/record-sequence-send-result';
import { SEQUENCE_SEND_UNIVERSAL_IDENTIFIER } from '../objects/sequence-send.object';

const SEND_EMAIL_STEP_ID = '4f64546e-3b88-4cc1-ad0b-5303981a41ec';
const RECORD_RESULT_STEP_ID = 'c1fe78e9-856b-4919-9c0b-d0338f6e5044';

// The record holds a whole serialized document, which the email step accepts
// when it arrives through a single variable in an HTML-mode body.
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
  universalIdentifier: '02dcb7ce-547d-478b-afc6-4a0982feead2',
  name: 'Sequenz-E-Mail senden',
  version: {
    trigger: {
      universalIdentifier: '988f5925-fc7d-400a-8a82-0f2c96a58c48',
      name: 'Sequenz-E-Mail angelegt',
      type: 'DATABASE_EVENT',
      settings: {
        objectUniversalIdentifier: SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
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
          // A member id resolves to that member's first mailbox, so the
          // workflow ships without an instance-specific account id.
          connectedAccountId:
            '{{trigger.properties.after.senderWorkspaceMemberId}}',
          recipients: { to: '{{trigger.properties.after.recipient}}' },
          subject: '{{trigger.properties.after.subject}}',
          body: BODY_FROM_RECORD,
          inReplyTo: '{{trigger.properties.after.inReplyTo}}',
        },
        // The next step stores the failure, so the run has to go on.
        errorHandlingOptions: {
          retryOnFailure: { value: 0 },
          continueOnFailure: { value: true },
        },
        nextStepIds: [RECORD_RESULT_STEP_ID],
      },
      {
        universalIdentifier: RECORD_RESULT_STEP_ID,
        name: 'Versandergebnis speichern',
        type: 'LOGIC_FUNCTION',
        logicFunctionUniversalIdentifier:
          RECORD_SEQUENCE_SEND_RESULT_UNIVERSAL_IDENTIFIER,
        input: {
          sequenceSendId: '{{trigger.properties.after.id}}',
          connectedAccountId: `{{${SEND_EMAIL_STEP_ID}.connectedAccountId}}`,
          headerMessageId: `{{${SEND_EMAIL_STEP_ID}.headerMessageId}}`,
        },
        errorHandlingOptions: {
          retryOnFailure: { value: 3 },
          continueOnFailure: { value: false },
        },
        nextStepIds: [],
      },
    ],
  },
});
