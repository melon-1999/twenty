import { defineLogicFunction } from 'twenty-sdk/define';
import { createApplicationRecordClient } from '../utils/record-client';
import {
  recordSequenceSendResult,
  type SequenceSendResult,
} from '../utils/record-sequence-send-result';

export const RECORD_SEQUENCE_SEND_RESULT_UNIVERSAL_IDENTIFIER =
  'c1907074-96ef-4bcc-9b5e-90d4196917cc';

const handler = (result: SequenceSendResult): Promise<{ sent: boolean }> =>
  recordSequenceSendResult(createApplicationRecordClient(), result);

export default defineLogicFunction({
  universalIdentifier: RECORD_SEQUENCE_SEND_RESULT_UNIVERSAL_IDENTIFIER,
  name: 'record-sequence-send-result',
  description:
    'Stores whether a sequence email went out and stops the enrollment when it did not.',
  timeoutSeconds: 30,
  handler,
  workflowActionTriggerSettings: {
    label: 'Versandergebnis speichern',
    icon: 'IconMailCheck',
    inputSchema: [
      {
        type: 'object',
        properties: {
          sequenceSendId: { type: 'string' },
          connectedAccountId: { type: 'string' },
          headerMessageId: { type: 'string' },
        },
      },
    ],
    outputSchema: [
      { type: 'object', properties: { sent: { type: 'boolean' } } },
    ],
  },
});
