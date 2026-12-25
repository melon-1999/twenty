import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  advanceSequences,
  MAX_FAILED_ATTEMPTS,
  SEND_RESULT_TIMEOUT_MS,
} from '../advance-sequences';
import { isUuid } from '../is-uuid';
import { type RecordClient } from '../record-client';
import {
  buildEnrollment,
  buildStep,
  createSequenceWorkspace,
  PERSON,
} from './create-sequence-workspace';

const NOW = new Date('2026-12-20T09:00:00.000Z');
const LATER = new Date('2026-12-20T09:15:00.000Z');

const createWorkspace = (
  initial: Parameters<typeof createSequenceWorkspace>[0],
) => {
  const workspace = createSequenceWorkspace(initial);
  const { sequenceEnrollments, sequenceSends } = workspace.tables;
  const afterSendsRead = vi.fn<() => void>();
  const client: RecordClient = {
    ...workspace.client,
    query: async (selection) => {
      const result = await workspace.client.query(selection);

      if ('sequenceSends' in selection) {
        afterSendsRead();
      }

      return result;
    },
  };

  return {
    ...workspace,
    afterSendsRead,
    enrollment: sequenceEnrollments[0],
    run: async (now = NOW) => {
      vi.setSystemTime(now);
      await advanceSequences(client, now);
    },
    markSends: (sendStatus: string) =>
      sequenceSends.forEach((send) => Object.assign(send, { sendStatus })),
  };
};

describe('advanceSequences', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should reach every active enrollment, however many there are', async () => {
    const { run, tables } = createWorkspace({
      sequenceEnrollments: Array.from({ length: 450 }, (_, index) =>
        buildEnrollment({ id: `enrollment-${index}` }),
      ),
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();

    expect(
      new Set(tables.sequenceSends.map(({ enrollmentId }) => enrollmentId))
        .size,
    ).toBe(450);
  });

  it('should handle the most overdue enrollments first', async () => {
    const { run, tables } = createWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ id: 'recent', nextSendAt: '2026-12-20T08:00:00Z' }),
        buildEnrollment({ id: 'overdue', nextSendAt: '2026-12-10T08:00:00Z' }),
        buildEnrollment({ id: 'new', nextSendAt: null }),
      ],
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();

    expect(
      tables.sequenceSends.map(({ enrollmentId }) => enrollmentId),
    ).toEqual(['new', 'overdue', 'recent']);
  });

  it('should send nothing for a sequence that is switched off', async () => {
    const { run, tables, enrollment } = createWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ sequence: { isActive: false, isTemplate: false } }),
      ],
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();

    expect(tables.sequenceSends).toEqual([]);
    expect(enrollment.status).toBe('ACTIVE');
  });

  it('should notice a reply while the next step is not due yet', async () => {
    const { run, enrollment } = createWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ nextSendAt: '2026-12-31T08:00:00.000Z' }),
      ],
      sequenceSteps: [buildStep('first', 1, { delayDays: 30 })],
      messageParticipants: [
        {
          id: 'participant',
          role: 'FROM',
          personId: 'person',
          message: { receivedAt: '2026-12-05T08:00:00.000Z' },
        },
      ],
    });

    await run();

    expect(enrollment).toMatchObject({ status: 'REPLIED', nextSendAt: null });
  });

  it('should not take a message from before an enrollment as its reply', async () => {
    const { run, tables } = createWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ id: 'old', createdAt: '2026-12-01T08:00:00.000Z' }),
        buildEnrollment({ id: 'new', createdAt: '2026-12-10T08:00:00.000Z' }),
      ],
      sequenceSteps: [buildStep('first', 1)],
      messageParticipants: [
        {
          id: 'participant',
          role: 'FROM',
          personId: 'person',
          message: { receivedAt: '2026-12-05T08:00:00.000Z' },
        },
      ],
    });

    await run();

    expect(
      tables.sequenceEnrollments.map(({ id, status }) => [id, status]),
    ).toEqual([
      ['old', 'REPLIED'],
      ['new', 'ACTIVE'],
    ]);
  });

  it('should move on only once the email went out', async () => {
    const { run, markSends, tables, enrollment } = createWorkspace({
      sequenceEnrollments: [buildEnrollment()],
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();
    await run(LATER);

    expect(tables.sequenceSends).toHaveLength(1);
    expect(tables.sequenceSends[0]).toMatchObject({
      sendStatus: 'PENDING',
      stepId: 'first',
      recipient: 'anna@example.com',
      senderWorkspaceMemberId: 'sender',
    });
    expect(isUuid(tables.sequenceSends[0].id)).toBe(true);
    expect(enrollment).toMatchObject({ status: 'ACTIVE', sentSteps: 0 });

    markSends('SENT');
    await run(LATER);

    expect(tables.sequenceSends).toHaveLength(1);
    expect(enrollment).toMatchObject({
      status: 'COMPLETED',
      sentSteps: 1,
      lastStepId: 'first',
      lastStepOrder: 1,
      lastSentAt: NOW.toISOString(),
    });
  });

  it('should not send twice when the run broke off after the send', async () => {
    const { run, markSends, tables, beforeMutation, enrollment } =
      createWorkspace({
        sequenceEnrollments: [buildEnrollment()],
        sequenceSteps: [buildStep('first', 1), buildStep('second', 2)],
      });

    await run();
    markSends('SENT');
    beforeMutation.mockImplementationOnce(() => {
      throw new Error('connection lost');
    });
    await run(LATER);

    expect(enrollment).toMatchObject({ sentSteps: 0, failureCount: 1 });

    await run(LATER);

    expect(tables.sequenceSends).toHaveLength(1);
    expect(enrollment).toMatchObject({
      sentSteps: 1,
      lastStepId: 'first',
      failureCount: 0,
    });
  });

  it('should not create a task twice when linking it failed', async () => {
    const { run, tables, beforeMutation, enrollment } = createWorkspace({
      sequenceEnrollments: [buildEnrollment()],
      sequenceSteps: [buildStep('call', 1, { stepType: 'TASK' })],
    });

    beforeMutation
      .mockImplementationOnce(() => undefined)
      .mockImplementationOnce(() => {
        throw new Error('connection lost');
      });
    await run();

    expect(tables.taskTargets).toEqual([]);

    await run(LATER);

    expect(tables.tasks).toHaveLength(1);
    expect(tables.taskTargets).toEqual([
      expect.objectContaining({
        taskId: tables.tasks[0].id,
        targetPersonId: 'person',
      }),
    ]);
    expect(enrollment.status).toBe('COMPLETED');
  });

  it('should go on with the others and give up on an enrollment that keeps failing', async () => {
    const { run, tables, beforeMutation, enrollment } = createWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ id: 'broken' }),
        buildEnrollment({ id: 'healthy' }),
      ],
      sequenceSteps: [buildStep('first', 1)],
    });
    const isBrokenSend = (name: string) => name === 'createSequenceSend';
    let sendAttempts = 0;

    beforeMutation.mockImplementation((name) => {
      if (isBrokenSend(name) && sendAttempts++ !== 1) {
        throw new Error('invalid value');
      }
    });
    await run();

    expect(tables.sequenceSends).toEqual([
      expect.objectContaining({ enrollmentId: 'healthy' }),
    ]);
    expect(enrollment).toMatchObject({ status: 'ACTIVE', failureCount: 1 });

    for (let attempt = 1; attempt < MAX_FAILED_ATTEMPTS; attempt++) {
      await run(LATER);
    }

    expect(enrollment).toMatchObject({ status: 'FAILED', failureCount: 0 });
  });

  it('should send a failed step again once someone sets the enrollment to active', async () => {
    const { run, markSends, tables } = createWorkspace({
      sequenceEnrollments: [buildEnrollment()],
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();
    markSends('FAILED');
    await run(LATER);

    expect(tables.sequenceSends).toHaveLength(2);
    expect(tables.sequenceSends[1].id).not.toBe(tables.sequenceSends[0].id);
    expect(tables.sequenceSends[1].sendStatus).toBe('PENDING');
  });

  it('should fail an enrollment whose email never got a result', async () => {
    const { run, tables, enrollment } = createWorkspace({
      sequenceEnrollments: [buildEnrollment()],
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();
    await run(new Date(NOW.getTime() + SEND_RESULT_TIMEOUT_MS + 1));

    expect(enrollment.status).toBe('FAILED');
    expect(tables.sequenceSends).toEqual([
      expect.objectContaining({ sendStatus: 'FAILED' }),
    ]);
  });

  it('should not overwrite a success that arrives while the send times out', async () => {
    const { run, markSends, tables, beforeMutation } = createWorkspace({
      sequenceEnrollments: [buildEnrollment()],
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();
    beforeMutation.mockImplementation((name) => {
      if (name === 'updateSequenceSends') {
        markSends('SENT');
      }
    });
    await run(new Date(NOW.getTime() + SEND_RESULT_TIMEOUT_MS + 1));

    expect(beforeMutation).toHaveBeenCalledWith(
      'updateSequenceSends',
      undefined,
    );
    expect(tables.sequenceSends[0].sendStatus).toBe('SENT');
  });

  it.each([
    ['paused', { status: 'PAUSED' }],
    ['failed', { status: 'FAILED' }],
    ['unsubscribed', { person: { ...PERSON, sequenceOptOut: true } }],
    ['switched off', { sequence: { isActive: false, isTemplate: false } }],
  ])(
    'should not send when the enrollment was %s after the batch was read',
    async (_, change) => {
      const { run, tables, afterSendsRead, enrollment } = createWorkspace({
        sequenceEnrollments: [buildEnrollment()],
        sequenceSteps: [buildStep('first', 1)],
      });

      afterSendsRead.mockImplementationOnce(() => {
        Object.assign(enrollment, change);
      });
      await run();

      expect(afterSendsRead).toHaveBeenCalled();
      expect(tables.sequenceSends).toEqual([]);
    },
  );

  it.each(['EMAIL', 'TASK'])(
    'should fail an %s step in the name of another member than the creator',
    async (stepType) => {
      const { run, tables, enrollment } = createWorkspace({
        sequenceEnrollments: [
          buildEnrollment({ createdBy: { workspaceMemberId: 'colleague' } }),
        ],
        sequenceSteps: [buildStep('first', 1, { stepType })],
      });

      await run();

      expect(tables.sequenceSends).toEqual([]);
      expect(tables.tasks).toEqual([]);
      expect(enrollment.status).toBe('FAILED');
    },
  );

  it.each([
    ['the sender', 'sender'],
    ['the API or a workflow', null],
  ])(
    'should send for an enrollment created by %s',
    async (_, workspaceMemberId) => {
      const { run, tables } = createWorkspace({
        sequenceEnrollments: [
          buildEnrollment({ createdBy: { workspaceMemberId } }),
        ],
        sequenceSteps: [buildStep('first', 1)],
      });

      await run();

      expect(tables.sequenceSends).toHaveLength(1);
    },
  );

  it('should not send a step again that moved behind the ones it had preceded', async () => {
    const { run, markSends, tables, enrollment } = createWorkspace({
      sequenceEnrollments: [buildEnrollment()],
      sequenceSteps: [buildStep('first', 1), buildStep('second', 2)],
    });

    await run();
    markSends('SENT');
    await run(LATER);
    tables.sequenceSteps[0].stepOrder = 3;
    await run(LATER);
    markSends('SENT');
    await run(LATER);
    await run(LATER);

    expect(tables.sequenceSends.map(({ stepId }) => stepId)).toEqual([
      'first',
      'second',
    ]);
    expect(enrollment.status).toBe('COMPLETED');
  });

  it('should send steps beyond the first two pages', async () => {
    const { run, tables } = createWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ sentSteps: 219, lastStepId: 'step-219' }),
      ],
      sequenceSteps: Array.from({ length: 220 }, (_, index) =>
        buildStep(`step-${index + 1}`, index + 1),
      ),
    });

    await run();

    expect(tables.sequenceSends).toEqual([
      expect.objectContaining({ stepId: 'step-220' }),
    ]);
  });

  it('should stop for a person who opted out', async () => {
    const { run, tables, enrollment } = createWorkspace({
      sequenceEnrollments: [
        buildEnrollment({ person: { ...PERSON, sequenceOptOut: true } }),
      ],
      sequenceSteps: [buildStep('first', 1)],
    });

    await run();

    expect(tables.sequenceSends).toEqual([]);
    expect(enrollment.status).toBe('UNSUBSCRIBED');
  });
});
