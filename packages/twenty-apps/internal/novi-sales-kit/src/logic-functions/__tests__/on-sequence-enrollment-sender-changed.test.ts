import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildEnrollment,
  createSequenceWorkspace,
} from '../../utils/__tests__/create-sequence-workspace';
import onSequenceEnrollmentSenderChanged from '../on-sequence-enrollment-sender-changed';

const { createClientMock } = vi.hoisted(() => ({ createClientMock: vi.fn() }));

vi.mock('../../utils/record-client', () => ({
  createApplicationRecordClient: createClientMock,
}));

type SenderEvent = {
  before?: { senderId: string | null };
  after?: { senderId: string | null };
  workspaceMemberId?: string;
};

describe('on-sequence-enrollment-sender-changed', () => {
  let workspace: ReturnType<typeof createSequenceWorkspace>;

  const handle = ({ workspaceMemberId, ...properties }: SenderEvent) =>
    onSequenceEnrollmentSenderChanged.config.handler(
      {
        events: [{ recordId: 'enrollment', properties, workspaceMemberId }],
      },
      {
        retryCount: 0,
        maxRetries: 0,
        workspaceId: 'workspace',
        userWorkspaceId: null,
        workspaceMemberId: workspaceMemberId ?? null,
      },
    );
  const status = () => workspace.tables.sequenceEnrollments[0].status;

  beforeEach(() => {
    workspace = createSequenceWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ createdBy: { workspaceMemberId: 'sender' } }),
      ],
    });
    createClientMock.mockReturnValue(workspace.client);
  });

  it('should stop an enrollment created for the mailbox of someone else', async () => {
    await handle({
      after: { senderId: 'sender' },
      workspaceMemberId: 'intruder',
    });

    expect(status()).toBe('FAILED');
  });

  it('should stop an enrollment switched to the mailbox of someone else', async () => {
    await handle({
      before: { senderId: 'intruder' },
      after: { senderId: 'sender' },
      workspaceMemberId: 'intruder',
    });

    expect(status()).toBe('FAILED');
  });

  it.each<[string, SenderEvent]>([
    [
      'the own mailbox',
      { after: { senderId: 'sender' }, workspaceMemberId: 'sender' },
    ],
    ['a sender set without a member', { after: { senderId: 'sender' } }],
    [
      'a sender that did not change',
      {
        before: { senderId: 'sender' },
        after: { senderId: 'sender' },
        workspaceMemberId: 'colleague',
      },
    ],
    [
      'a deleted enrollment',
      { before: { senderId: 'sender' }, workspaceMemberId: 'colleague' },
    ],
    [
      'a sender that was corrected since',
      { after: { senderId: 'previous' }, workspaceMemberId: 'sender' },
    ],
  ])('should go on with %s', async (_, event) => {
    await handle(event);

    expect(status()).toBe('ACTIVE');
  });
});
