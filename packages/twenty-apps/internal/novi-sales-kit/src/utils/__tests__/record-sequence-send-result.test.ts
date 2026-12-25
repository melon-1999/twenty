import { describe, expect, it } from 'vitest';
import { recordSequenceSendResult } from '../record-sequence-send-result';
import {
  buildEnrollment,
  createSequenceWorkspace,
} from './create-sequence-workspace';

const createWorkspace = (status = 'ACTIVE', sendStatus = 'PENDING') => {
  const enrollment = buildEnrollment({ status });

  return createSequenceWorkspace({
    sequenceEnrollments: [enrollment],
    sequenceSends: [{ id: 'send', sendStatus, enrollment }],
  });
};

describe('recordSequenceSendResult', () => {
  it('should keep the message id of an email that went out', async () => {
    const { client, tables } = createWorkspace();

    await recordSequenceSendResult(client, {
      sequenceSendId: 'send',
      connectedAccountId: 'mailbox',
      headerMessageId: '<message>',
    });

    expect(tables.sequenceSends[0]).toMatchObject({
      sendStatus: 'SENT',
      headerMessageId: '<message>',
    });
    expect(tables.sequenceEnrollments[0].status).toBe('ACTIVE');
  });

  it('should stop the enrollment when the email step failed', async () => {
    const { client, tables } = createWorkspace();

    await recordSequenceSendResult(client, { sequenceSendId: 'send' });

    expect(tables.sequenceSends[0].sendStatus).toBe('FAILED');
    expect(tables.sequenceEnrollments[0].status).toBe('FAILED');
  });

  it('should leave an enrollment alone that already ended', async () => {
    const { client, tables } = createWorkspace('UNSUBSCRIBED');

    await recordSequenceSendResult(client, { sequenceSendId: 'send' });

    expect(tables.sequenceSends[0].sendStatus).toBe('FAILED');
    expect(tables.sequenceEnrollments[0].status).toBe('UNSUBSCRIBED');
  });

  it.each(['SENT', 'FAILED'])(
    'should ignore a late failure of a send that is already %s',
    async (sendStatus) => {
      const { client, tables, beforeMutation } = createWorkspace(
        'ACTIVE',
        sendStatus,
      );

      await recordSequenceSendResult(client, { sequenceSendId: 'send' });

      expect(beforeMutation).not.toHaveBeenCalled();
      expect(tables.sequenceSends[0].sendStatus).toBe(sendStatus);
      expect(tables.sequenceEnrollments[0].status).toBe('ACTIVE');
    },
  );

  it('should still record a success that arrives after the timeout', async () => {
    const { client, tables } = createWorkspace('FAILED', 'FAILED');

    await recordSequenceSendResult(client, {
      sequenceSendId: 'send',
      connectedAccountId: 'mailbox',
      headerMessageId: '<message>',
    });

    expect(tables.sequenceSends[0]).toMatchObject({
      sendStatus: 'SENT',
      headerMessageId: '<message>',
    });
  });
});
