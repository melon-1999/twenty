import { describe, expect, it } from 'vitest';
import { findLastSentMessageId } from '../find-last-sent-message-id';
import { createSequenceWorkspace } from './create-sequence-workspace';

const ENROLLMENT = {
  enrollmentId: 'enrollment',
  enrolledAt: '2026-12-01T08:00:00.000Z',
  senderId: 'sender',
  recipient: 'anna@example.com',
};

const buildSend = (id: string, overrides: Record<string, unknown>) => ({
  id,
  enrollmentId: 'enrollment',
  sendStatus: 'SENT',
  recipient: 'anna@example.com',
  senderWorkspaceMemberId: 'sender',
  subject: 'Angebot',
  createdAt: '2026-12-02T08:00:00.000Z',
  ...overrides,
});

const buildSyncedMessage = (
  id: string,
  { subject = 'Angebot', from = 'sender' } = {},
) => ({
  id,
  role: 'TO',
  handle: 'anna@example.com',
  message: {
    subject,
    headerMessageId: `<${id}>`,
    receivedAt: '2026-12-02T08:01:00.000Z',
    messageParticipants: {
      edges: [{ node: { role: 'FROM', workspaceMemberId: from } }],
    },
  },
});

describe('findLastSentMessageId', () => {
  it('should answer the latest email that went out in this enrollment', async () => {
    const { client } = createSequenceWorkspace({
      sequenceSends: [
        buildSend('older', { headerMessageId: '<older>' }),
        buildSend('latest', {
          headerMessageId: '<latest>',
          createdAt: '2026-12-05T08:00:00.000Z',
        }),
        buildSend('failed', {
          sendStatus: 'FAILED',
          createdAt: '2026-12-06T08:00:00.000Z',
        }),
        buildSend('other', {
          enrollmentId: 'other',
          headerMessageId: '<other>',
          createdAt: '2026-12-07T08:00:00.000Z',
        }),
      ],
    });

    expect(await findLastSentMessageId(client, ENROLLMENT)).toBe('<latest>');
  });

  it.each([
    ['another recipient', { recipient: 'old@example.com' }],
    ['another sender', { senderWorkspaceMemberId: 'colleague' }],
  ])('should not answer an email with %s', async (_, overrides) => {
    const { client } = createSequenceWorkspace({
      sequenceSends: [
        buildSend('matching', { headerMessageId: '<matching>' }),
        buildSend('changed', {
          headerMessageId: '<changed>',
          createdAt: '2026-12-05T08:00:00.000Z',
          ...overrides,
        }),
      ],
    });

    expect(await findLastSentMessageId(client, ENROLLMENT)).toBe('<matching>');
  });

  it('should ignore mails of other senders and other topics for older sends', async () => {
    const { client } = createSequenceWorkspace({
      sequenceSends: [buildSend('legacy', { sendStatus: null })],
      messageParticipants: [
        buildSyncedMessage('colleague', { from: 'colleague' }),
        buildSyncedMessage('invoice', { subject: 'Rechnung' }),
        buildSyncedMessage('own'),
      ],
    });

    expect(await findLastSentMessageId(client, ENROLLMENT)).toBe('<own>');
  });

  it('should start a new thread when the sequence sent nothing yet', async () => {
    const { client } = createSequenceWorkspace({
      messageParticipants: [buildSyncedMessage('own')],
    });

    expect(await findLastSentMessageId(client, ENROLLMENT)).toBeUndefined();
  });
});
