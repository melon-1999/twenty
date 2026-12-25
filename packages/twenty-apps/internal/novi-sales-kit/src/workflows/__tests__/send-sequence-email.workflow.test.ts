import { describe, expect, it } from 'vitest';
import { RECORD_SEQUENCE_SEND_RESULT_UNIVERSAL_IDENTIFIER } from '../../logic-functions/record-sequence-send-result';
import sendSequenceEmail from '../send-sequence-email.workflow';

describe('send sequence email workflow', () => {
  it('should store the result also when sending failed', () => {
    const { success, errors, config } = sendSequenceEmail;
    const [sendStep, resultStep] = config.version.steps;

    expect({ success, errors }).toEqual({ success: true, errors: [] });
    expect(sendStep).toMatchObject({
      type: 'SEND_EMAIL',
      errorHandlingOptions: {
        retryOnFailure: { value: 0 },
        continueOnFailure: { value: true },
      },
      nextStepIds: [resultStep.universalIdentifier],
    });
    expect(resultStep).toMatchObject({
      type: 'LOGIC_FUNCTION',
      logicFunctionUniversalIdentifier:
        RECORD_SEQUENCE_SEND_RESULT_UNIVERSAL_IDENTIFIER,
    });
  });
});
