import {
  SEQUENCE_SEND_STATUS,
  SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
} from '../objects/sequence-send.object';
import { SEQUENCE_STEP_TYPE } from '../objects/sequence-step.object';
import { buildEmailDocument } from './build-email-document';
import { computeStepDueAt } from './compute-step-due-at';
import {
  buildClickUrl,
  buildOpenPixelUrl,
  buildTrackingFooter,
  collectTextLinks,
  EMAIL_TRACKING_DEFAULT_VARIABLE,
  resolveTrackingLevel,
  tracksClicks,
  tracksOpens,
} from './email-tracking';
import { findLastSentMessageId } from './find-last-sent-message-id';
import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';
import { resolvePlaceholders } from './resolve-placeholders';
import {
  fetchSequenceSteps,
  findNextStep,
  type SequenceProgress,
  type SequenceStep,
} from './sequence-steps';
import { buildUnsubscribeFooter } from './sequence-unsubscribe';
import { buildStableUuid } from './stable-uuid';

const ENROLLMENT_CHUNK_SIZE = 50;
const HOUR_IN_MS = 60 * 60 * 1000;

export const MAX_FAILED_ATTEMPTS = 5;
export const SEND_RESULT_TIMEOUT_MS = 24 * HOUR_IN_MS;

// Below the timeout of the function, so a run ends between two enrollments.
const MAX_RUN_MS = 200 * 1000;

type QueuedEnrollment = { id: string; nextSendAt?: string | null };

type Enrollment = SequenceProgress & {
  id: string;
  createdAt: string;
  lastSentAt?: string | null;
  nextSendAt?: string | null;
  failureCount?: number | null;
  senderId?: string | null;
  createdBy?: { workspaceMemberId?: string | null } | null;
  sequenceId?: string | null;
  sequence?: {
    name?: string | null;
    isActive?: boolean | null;
    isTemplate?: boolean | null;
  } | null;
  person?: {
    id: string;
    name?: { firstName?: string | null; lastName?: string | null } | null;
    emails?: { primaryEmail?: string | null } | null;
    company?: { name?: string | null } | null;
    sequenceOptOut?: boolean | null;
    emailTracking?: string | null;
  } | null;
};

const ACTIVE_ENROLLMENT_FILTER = {
  and: [{ status: { eq: 'ACTIVE' } }, { sequence: { isActive: { eq: true } } }],
};

const ENROLLMENT_NODE = {
  id: true,
  createdAt: true,
  sentSteps: true,
  lastStepId: true,
  lastStepOrder: true,
  lastSentAt: true,
  nextSendAt: true,
  failureCount: true,
  senderId: true,
  createdBy: { workspaceMemberId: true },
  sequenceId: true,
  sequence: { name: true, isActive: true, isTemplate: true },
  person: {
    id: true,
    name: { firstName: true, lastName: true },
    emails: { primaryEmail: true },
    company: { name: true },
    sequenceOptOut: true,
    emailTracking: true,
  },
};

const INCLUDING_DELETED = {
  or: [{ deletedAt: { is: 'NULL' } }, { deletedAt: { is: 'NOT_NULL' } }],
};

const updateEnrollment = (
  client: RecordClient,
  id: string,
  data: Record<string, unknown>,
) =>
  client.mutation({
    updateSequenceEnrollment: { __args: { id, data }, id: true },
  });

const failEnrollment = (client: RecordClient, id: string) =>
  updateEnrollment(client, id, {
    status: 'FAILED',
    nextSendAt: null,
    failureCount: 0,
  });

const toTime = (value: string): number => new Date(value).getTime();

const findRepliedEnrollmentIds = async (
  client: RecordClient,
  enrollments: Enrollment[],
): Promise<Set<string>> => {
  const enrollmentsWithPerson = enrollments.filter(({ person }) => !!person);

  if (enrollmentsWithPerson.length === 0) {
    return new Set();
  }

  const earliestEnrolledAt = Math.min(
    ...enrollmentsWithPerson.map(({ createdAt }) => toTime(createdAt)),
  );
  const participants = await fetchAllPages<{
    personId?: string | null;
    message?: { receivedAt?: string | null } | null;
  }>(
    client,
    'messageParticipants',
    {
      and: [
        { role: { eq: 'FROM' } },
        {
          personId: {
            in: [
              ...new Set(enrollmentsWithPerson.map(({ person }) => person?.id)),
            ],
          },
        },
        {
          message: {
            receivedAt: { gte: new Date(earliestEnrolledAt).toISOString() },
          },
        },
      ],
    },
    { personId: true, message: { receivedAt: true } },
    { throwOnTruncate: true },
  );
  const lastReceivedAtByPersonId = new Map<string, number>();

  for (const { personId, message } of participants) {
    if (personId && message?.receivedAt) {
      lastReceivedAtByPersonId.set(
        personId,
        Math.max(
          lastReceivedAtByPersonId.get(personId) ?? 0,
          toTime(message.receivedAt),
        ),
      );
    }
  }

  return new Set(
    enrollmentsWithPerson
      .filter(
        ({ person, createdAt }) =>
          (lastReceivedAtByPersonId.get(person?.id ?? '') ?? 0) >=
          toTime(createdAt),
      )
      .map(({ id }) => id),
  );
};

const completeStep = (
  client: RecordClient,
  enrollment: Enrollment,
  steps: SequenceStep[],
  step: SequenceStep,
  completedAt: string,
) => {
  const progress = {
    sentSteps: (enrollment.sentSteps ?? 0) + 1,
    lastStepId: step.id,
    lastStepOrder: step.stepOrder ?? null,
  };
  // A step that moved behind the last one may have been done before it.
  const lastSentAt =
    enrollment.lastSentAt && toTime(enrollment.lastSentAt) > toTime(completedAt)
      ? enrollment.lastSentAt
      : completedAt;
  const followingStep = findNextStep(steps, progress);

  return updateEnrollment(client, enrollment.id, {
    ...progress,
    lastSentAt,
    ...(followingStep
      ? {
          nextSendAt: computeStepDueAt({
            previousEmailOrEnrollmentAt: lastSentAt,
            delayDays: followingStep.delayDays,
          }).toISOString(),
        }
      : { status: 'COMPLETED', nextSendAt: null }),
  });
};

type StepRecord = { id: string; createdAt: string };

// Returns when the task was created, also when an earlier run did it.
const ensureStepTask = async (
  client: RecordClient,
  {
    step,
    enrollment,
    personId,
    title,
    body,
    now,
  }: {
    step: SequenceStep;
    enrollment: Enrollment;
    personId: string;
    title: string;
    body: string;
    now: Date;
  },
): Promise<string> => {
  const taskId = buildStableUuid('sequence-task', enrollment.id, step.id);
  const taskTargetId = buildStableUuid('sequence-task-target', taskId);
  const [existingTask] = await fetchAllPages<StepRecord>(
    client,
    'tasks',
    { and: [{ id: { eq: taskId } }, INCLUDING_DELETED] },
    { id: true, createdAt: true },
  );

  if (!existingTask) {
    await client.mutation({
      createTask: {
        __args: {
          data: {
            id: taskId,
            title,
            status: 'TODO',
            dueAt: now.toISOString(),
            assigneeId: enrollment.senderId ?? null,
            activityType: step.activityType ?? 'TASK',
            ...(body.trim() ? { bodyV2: { markdown: body } } : {}),
          },
        },
        id: true,
      },
    });
  }

  const [existingTarget] = existingTask
    ? await fetchAllPages<{ id: string }>(
        client,
        'taskTargets',
        { and: [{ id: { eq: taskTargetId } }, INCLUDING_DELETED] },
        { id: true },
      )
    : [];

  if (!existingTarget) {
    await client.mutation({
      createTaskTarget: {
        __args: {
          data: { id: taskTargetId, taskId, targetPersonId: personId },
        },
        id: true,
      },
    });
  }

  return existingTask?.createdAt ?? now.toISOString();
};

const createStepSend = async (
  client: RecordClient,
  {
    sendId,
    step,
    enrollment,
    senderId,
    recipient,
    subject,
    body,
    trackingChoice,
  }: {
    sendId: string;
    step: SequenceStep;
    enrollment: Enrollment;
    senderId: string;
    recipient: string;
    subject: string;
    body: string;
    trackingChoice: string | null | undefined;
  },
): Promise<void> => {
  const inReplyTo =
    step.replyInThread === true
      ? await findLastSentMessageId(client, {
          enrollmentId: enrollment.id,
          enrolledAt: enrollment.createdAt,
          senderId,
          recipient,
        })
      : undefined;
  const serverUrl = process.env.TWENTY_API_URL;
  const trackingLevel = serverUrl
    ? resolveTrackingLevel(
        trackingChoice,
        process.env[EMAIL_TRACKING_DEFAULT_VARIABLE],
      )
    : 'NONE';
  const trackedLinks = tracksClicks(trackingLevel)
    ? collectTextLinks(body)
    : [];
  const unsubscribeFooter = buildUnsubscribeFooter(serverUrl, enrollment.id);

  await client.mutation({
    createSequenceSend: {
      __args: {
        data: {
          id: sendId,
          name: subject,
          enrollmentId: enrollment.id,
          stepId: step.id,
          sendStatus: SEQUENCE_SEND_STATUS.PENDING,
          recipient,
          subject,
          bodyDocument: buildEmailDocument(body, {
            footerLinks: [
              ...(serverUrl && trackingLevel !== 'NONE'
                ? [buildTrackingFooter(serverUrl, sendId, trackingLevel)]
                : []),
              ...(unsubscribeFooter ? [unsubscribeFooter] : []),
            ],
            linkHref: (url) =>
              serverUrl && trackedLinks.includes(url)
                ? buildClickUrl(serverUrl, sendId, trackedLinks.indexOf(url))
                : url,
            pixelSrc:
              serverUrl && tracksOpens(trackingLevel)
                ? buildOpenPixelUrl(serverUrl, sendId)
                : undefined,
          }),
          senderWorkspaceMemberId: senderId,
          stepOrder: step.stepOrder,
          inReplyTo: inReplyTo ?? '',
          tracking: trackingLevel,
          trackedLinks: JSON.stringify(trackedLinks),
        },
      },
      id: true,
    },
  });
};

type StepSend = StepRecord & { sendStatus?: string | null };

const fetchStepSends = (
  client: RecordClient,
  enrollmentId: string,
  stepId: string,
): Promise<StepSend[]> =>
  fetchAllPages<StepSend>(
    client,
    'sequenceSends',
    {
      and: [
        { enrollmentId: { eq: enrollmentId } },
        { stepId: { eq: stepId } },
        INCLUDING_DELETED,
      ],
    },
    { id: true, createdAt: true, sendStatus: true },
  );

const isStillSendable = async (
  client: RecordClient,
  enrollmentId: string,
): Promise<boolean> => {
  const [current] = await fetchAllPages<Pick<Enrollment, 'person'>>(
    client,
    'sequenceEnrollments',
    { and: [{ id: { eq: enrollmentId } }, ACTIVE_ENROLLMENT_FILTER] },
    { person: { id: true, sequenceOptOut: true } },
  );

  return !!current?.person && !current.person.sequenceOptOut;
};

const advanceEnrollment = async (
  client: RecordClient,
  enrollment: Enrollment,
  steps: SequenceStep[],
  hasReplied: boolean,
  now: Date,
): Promise<void> => {
  const person = enrollment.person;

  if (!person) {
    await failEnrollment(client, enrollment.id);

    return;
  }

  if (person.sequenceOptOut) {
    await updateEnrollment(client, enrollment.id, {
      status: 'UNSUBSCRIBED',
      nextSendAt: null,
    });

    return;
  }

  if (hasReplied) {
    await updateEnrollment(client, enrollment.id, {
      status: 'REPLIED',
      nextSendAt: null,
    });

    return;
  }

  const step = findNextStep(steps, enrollment);

  if (!step) {
    await updateEnrollment(client, enrollment.id, {
      status: 'COMPLETED',
      nextSendAt: null,
    });

    return;
  }

  const dueAt = computeStepDueAt({
    previousEmailOrEnrollmentAt: enrollment.lastSentAt ?? enrollment.createdAt,
    delayDays: step.delayDays,
  });

  if (dueAt > now) {
    if (
      !enrollment.nextSendAt ||
      toTime(enrollment.nextSendAt) !== dueAt.getTime()
    ) {
      await updateEnrollment(client, enrollment.id, {
        nextSendAt: dueAt.toISOString(),
      });
    }

    return;
  }

  const recipient = person.emails?.primaryEmail;
  const isTaskStep = step.stepType === SEQUENCE_STEP_TYPE.TASK;
  const senderId = enrollment.senderId;
  const creatorId = enrollment.createdBy?.workspaceMemberId;
  // Members may only send from their own mailbox. The API and workflows create
  // enrollments without a member and may name any sender.
  const isForeignSender = !!creatorId && creatorId !== senderId;

  if (!senderId || isForeignSender || (!recipient && !isTaskStep)) {
    await failEnrollment(client, enrollment.id);

    return;
  }

  const placeholderValues = {
    firstName: person.name?.firstName,
    lastName: person.name?.lastName,
    companyName: person.company?.name,
  };
  const subject = resolvePlaceholders(step.subject ?? '', placeholderValues);
  const body = resolvePlaceholders(step.body ?? '', placeholderValues);

  if (isTaskStep || !recipient) {
    const completedAt = await ensureStepTask(client, {
      step,
      enrollment,
      personId: person.id,
      title: subject || enrollment.sequence?.name || 'Sequenz',
      body,
      now,
    });

    await completeStep(client, enrollment, steps, step, completedAt);

    return;
  }

  const sends = await fetchStepSends(client, enrollment.id, step.id);

  // The batch was read a while ago: a pause, an unsubscribe or a failed send
  // since then must win.
  if (!(await isStillSendable(client, enrollment.id))) {
    return;
  }

  const sentSend = sends.find(
    ({ sendStatus }) => sendStatus === SEQUENCE_SEND_STATUS.SENT,
  );

  if (sentSend) {
    await completeStep(client, enrollment, steps, step, sentSend.createdAt);

    return;
  }

  const pendingSend = sends.find(
    ({ sendStatus }) => sendStatus !== SEQUENCE_SEND_STATUS.FAILED,
  );

  if (pendingSend) {
    // Without a result the workflow is switched off or broke off. Sending
    // again on a guess could deliver the email twice, so a person decides.
    if (
      now.getTime() - toTime(pendingSend.createdAt) >
      SEND_RESULT_TIMEOUT_MS
    ) {
      await failEnrollment(client, enrollment.id);
      await client.mutation({
        updateSequenceSends: {
          __args: {
            filter: {
              and: [
                { id: { eq: pendingSend.id } },
                { sendStatus: { eq: SEQUENCE_SEND_STATUS.PENDING } },
              ],
            },
            data: { sendStatus: SEQUENCE_SEND_STATUS.FAILED },
          },
          id: true,
        },
      });
    }

    return;
  }

  // Failed sends only remain here once someone set the enrollment back to
  // active. Each new attempt gets its own id.
  await createStepSend(client, {
    sendId: buildStableUuid(
      SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
      enrollment.id,
      step.id,
      String(sends.length),
    ),
    step,
    enrollment,
    senderId,
    recipient,
    subject,
    body,
    trackingChoice: person.emailTracking,
  });
};

const countFailure = async (
  client: RecordClient,
  enrollment: Enrollment,
): Promise<void> => {
  const failureCount = (enrollment.failureCount ?? 0) + 1;

  try {
    if (failureCount >= MAX_FAILED_ATTEMPTS) {
      await failEnrollment(client, enrollment.id);
    } else {
      await updateEnrollment(client, enrollment.id, { failureCount });
    }
  } catch (error) {
    console.error(
      `Could not count the failure of sequence enrollment ${enrollment.id}`,
      error,
    );
  }
};

// Waiting enrollments come after the due ones: they only need the check for
// replies, which also runs right before each send.
const fetchQueue = async (client: RecordClient): Promise<string[]> => {
  const queued = await fetchAllPages<QueuedEnrollment>(
    client,
    'sequenceEnrollments',
    ACTIVE_ENROLLMENT_FILTER,
    { id: true, nextSendAt: true },
  );
  const getDueTime = ({ nextSendAt }: QueuedEnrollment) =>
    nextSendAt ? toTime(nextSendAt) : 0;

  return queued
    .sort((left, right) => getDueTime(left) - getDueTime(right))
    .map(({ id }) => id);
};

export const advanceSequences = async (
  client: RecordClient,
  now: Date = new Date(),
): Promise<void> => {
  const deadline = Date.now() + MAX_RUN_MS;
  const queue = await fetchQueue(client);
  const stepsBySequenceId = new Map<string, SequenceStep[]>();

  for (let start = 0; start < queue.length; start += ENROLLMENT_CHUNK_SIZE) {
    const chunkIds = queue.slice(start, start + ENROLLMENT_CHUNK_SIZE);
    let enrollments: Enrollment[];
    let repliedEnrollmentIds: Set<string>;

    try {
      const enrollmentById = new Map(
        (
          await fetchAllPages<Enrollment>(
            client,
            'sequenceEnrollments',
            { and: [{ id: { in: chunkIds } }, ACTIVE_ENROLLMENT_FILTER] },
            ENROLLMENT_NODE,
          )
        ).map((enrollment) => [enrollment.id, enrollment]),
      );

      enrollments = chunkIds.flatMap((id) => {
        const enrollment = enrollmentById.get(id);

        return enrollment && enrollment.sequence?.isTemplate !== true
          ? [enrollment]
          : [];
      });
      repliedEnrollmentIds = await findRepliedEnrollmentIds(
        client,
        enrollments,
      );
    } catch (error) {
      console.error('Could not load a batch of sequence enrollments', error);
      continue;
    }

    for (const enrollment of enrollments) {
      if (Date.now() > deadline) {
        console.warn(
          `Sequences stopped early, ${queue.length - start} enrollments or fewer wait for the next run`,
        );

        return;
      }

      try {
        const sequenceId = enrollment.sequenceId;

        if (!sequenceId) {
          continue;
        }

        const steps =
          stepsBySequenceId.get(sequenceId) ??
          (await fetchSequenceSteps(client, sequenceId));

        stepsBySequenceId.set(sequenceId, steps);
        await advanceEnrollment(
          client,
          enrollment,
          steps,
          repliedEnrollmentIds.has(enrollment.id),
          now,
        );

        if (enrollment.failureCount) {
          await updateEnrollment(client, enrollment.id, { failureCount: 0 });
        }
      } catch (error) {
        console.error(`Sequence enrollment ${enrollment.id} failed`, error);
        await countFailure(client, enrollment);
      }
    }
  }
};
