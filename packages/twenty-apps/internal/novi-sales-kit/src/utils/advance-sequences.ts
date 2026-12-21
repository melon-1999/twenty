import { randomUUID } from 'node:crypto';
import { buildEmailDocument } from './build-email-document';
import { computeStepDueAt } from './compute-step-due-at';
import { type RecordClient } from './record-client';
import { resolvePlaceholders } from './resolve-placeholders';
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
import { buildUnsubscribeFooter } from './sequence-unsubscribe';
import { SEQUENCE_STEP_TYPE } from '../objects/sequence-step.object';

const MAX_ENROLLMENTS_PER_RUN = 200;
const MAX_STEPS_PER_SEQUENCE = 50;

type SequenceStep = {
  stepOrder?: number | null;
  stepType?: string | null;
  replyInThread?: boolean | null;
  activityType?: string | null;
  delayDays?: number | null;
  subject?: string | null;
  body?: string | null;
};

type Enrollment = {
  id: string;
  createdAt: string;
  sentSteps?: number | null;
  lastSentAt?: string | null;
  nextSendAt?: string | null;
  senderId?: string | null;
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

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const updateEnrollment = (
  client: RecordClient,
  id: string,
  data: Record<string, unknown>,
) =>
  client.mutation({
    updateSequenceEnrollment: { __args: { id, data }, id: true },
  });

const hasPersonReplied = async (
  client: RecordClient,
  personId: string,
  since: string,
): Promise<boolean> => {
  const result = await client.query({
    messageParticipants: {
      __args: {
        filter: {
          and: [
            { role: { eq: 'FROM' } },
            { personId: { eq: personId } },
            { message: { receivedAt: { gte: since } } },
          ],
        },
        first: 1,
      },
      edges: { node: { id: true } },
    },
  });
  const participants = result.messageParticipants as Connection<{ id: string }>;

  return (participants?.edges?.length ?? 0) > 0;
};

type SentMessageParticipant = {
  message?: {
    headerMessageId?: string | null;
    receivedAt?: string | null;
  } | null;
};

// The sent email is stored as a message once the mailbox sync or the send
// itself persists it; its header id is what a reply refers to.
export const findLastSentMessageId = async (
  client: RecordClient,
  recipient: string,
  since: string,
): Promise<string | undefined> => {
  const result = await client.query({
    messageParticipants: {
      __args: {
        filter: {
          and: [
            { role: { eq: 'TO' } },
            { handle: { eq: recipient } },
            { message: { receivedAt: { gte: since } } },
          ],
        },
        first: 50,
      },
      edges: {
        node: { message: { headerMessageId: true, receivedAt: true } },
      },
    },
  });

  return (
    (
      (result.messageParticipants as Connection<SentMessageParticipant>)
        ?.edges ?? []
    )
      .map(({ node }) => node.message)
      .filter((message) => !!message?.headerMessageId)
      .sort((a, b) =>
        (b?.receivedAt ?? '').localeCompare(a?.receivedAt ?? ''),
      )[0]?.headerMessageId ?? undefined
  );
};

const createStepTask = async (
  client: RecordClient,
  step: SequenceStep,
  enrollment: Enrollment,
  personId: string,
  title: string,
  body: string,
  now: Date,
): Promise<void> => {
  const task = await client.mutation({
    createTask: {
      __args: {
        data: {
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
  const taskId = (task.createTask as { id?: string } | undefined)?.id;

  if (taskId) {
    await client.mutation({
      createTaskTarget: {
        __args: { data: { taskId, targetPersonId: personId } },
        id: true,
      },
    });
  }
};

const fetchSteps = async (
  client: RecordClient,
  sequenceId: string,
): Promise<SequenceStep[]> => {
  const result = await client.query({
    sequenceSteps: {
      __args: {
        filter: { sequenceId: { eq: sequenceId } },
        orderBy: [{ stepOrder: 'AscNullsLast' }],
        first: MAX_STEPS_PER_SEQUENCE,
      },
      edges: {
        node: {
          stepOrder: true,
          delayDays: true,
          subject: true,
          body: true,
          stepType: true,
          replyInThread: true,
          activityType: true,
        },
      },
    },
  });
  const steps = result.sequenceSteps as Connection<SequenceStep>;

  return (steps?.edges ?? []).map((edge) => edge.node);
};

const advanceEnrollment = async (
  client: RecordClient,
  enrollment: Enrollment,
  steps: SequenceStep[],
  now: Date,
): Promise<void> => {
  const person = enrollment.person;

  if (!person) {
    await updateEnrollment(client, enrollment.id, {
      status: 'FAILED',
      nextSendAt: null,
    });

    return;
  }

  if (person.sequenceOptOut) {
    await updateEnrollment(client, enrollment.id, {
      status: 'UNSUBSCRIBED',
      nextSendAt: null,
    });

    return;
  }

  if (await hasPersonReplied(client, person.id, enrollment.createdAt)) {
    await updateEnrollment(client, enrollment.id, {
      status: 'REPLIED',
      nextSendAt: null,
    });

    return;
  }

  const sentSteps = enrollment.sentSteps ?? 0;
  const step = steps[sentSteps];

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
    if (enrollment.nextSendAt !== dueAt.toISOString()) {
      await updateEnrollment(client, enrollment.id, {
        nextSendAt: dueAt.toISOString(),
      });
    }

    return;
  }

  const recipient = person.emails?.primaryEmail;
  const isTaskStep = step.stepType === SEQUENCE_STEP_TYPE.TASK;

  if ((!recipient && !isTaskStep) || !enrollment.senderId) {
    await updateEnrollment(client, enrollment.id, {
      status: 'FAILED',
      nextSendAt: null,
    });

    return;
  }

  const placeholderValues = {
    firstName: person.name?.firstName,
    lastName: person.name?.lastName,
    companyName: person.company?.name,
  };
  const subject = resolvePlaceholders(step.subject ?? '', placeholderValues);

  if (isTaskStep) {
    await createStepTask(
      client,
      step,
      enrollment,
      person.id,
      subject || enrollment.sequence?.name || 'Sequenz',
      resolvePlaceholders(step.body ?? '', placeholderValues),
      now,
    );
  } else {
    const inReplyTo =
      step.replyInThread === true && recipient
        ? await findLastSentMessageId(client, recipient, enrollment.createdAt)
        : undefined;

    const body = resolvePlaceholders(step.body ?? '', placeholderValues);
    const serverUrl = process.env.TWENTY_API_URL;
    const sendId = randomUUID();
    const trackingLevel = serverUrl
      ? resolveTrackingLevel(
          person.emailTracking,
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
            senderWorkspaceMemberId: enrollment.senderId,
            stepOrder: step.stepOrder,
            inReplyTo: inReplyTo ?? '',
            tracking: trackingLevel,
            trackedLinks: JSON.stringify(trackedLinks),
          },
        },
        id: true,
      },
    });
  }

  const followingStep = steps[sentSteps + 1];

  await updateEnrollment(client, enrollment.id, {
    sentSteps: sentSteps + 1,
    lastSentAt: now.toISOString(),
    ...(followingStep
      ? {
          nextSendAt: computeStepDueAt({
            previousEmailOrEnrollmentAt: now.toISOString(),
            delayDays: followingStep.delayDays,
          }).toISOString(),
        }
      : { status: 'COMPLETED', nextSendAt: null }),
  });
};

export const advanceSequences = async (client: RecordClient): Promise<void> => {
  const result = await client.query({
    sequenceEnrollments: {
      __args: {
        filter: { status: { eq: 'ACTIVE' } },
        first: MAX_ENROLLMENTS_PER_RUN,
      },
      edges: {
        node: {
          id: true,
          createdAt: true,
          sentSteps: true,
          lastSentAt: true,
          nextSendAt: true,
          senderId: true,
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
        },
      },
    },
  });
  const enrollments = result.sequenceEnrollments as Connection<Enrollment>;
  const stepsBySequenceId = new Map<string, SequenceStep[]>();
  const now = new Date();

  for (const { node: enrollment } of enrollments?.edges ?? []) {
    if (
      !enrollment.sequenceId ||
      !enrollment.sequence?.isActive ||
      enrollment.sequence.isTemplate === true
    ) {
      continue;
    }

    if (!stepsBySequenceId.has(enrollment.sequenceId)) {
      stepsBySequenceId.set(
        enrollment.sequenceId,
        await fetchSteps(client, enrollment.sequenceId),
      );
    }

    await advanceEnrollment(
      client,
      enrollment,
      stepsBySequenceId.get(enrollment.sequenceId) ?? [],
      now,
    );
  }
};
