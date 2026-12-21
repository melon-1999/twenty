import { buildEmailDocument } from './build-email-document';
import {
  buildReminderText,
  computeTaskReminders,
  type ReminderTask,
} from './compute-task-reminders';
import { digestSince, sendFollowerDigests } from './deal-followers';
import { createMetadataClient } from './metadata-client';
import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';
import { loadOpportunityFields } from './stage-requirements';
import { TASK_REMINDER_TIME_ZONE } from './task-reminder-settings';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

type MemberNode = {
  id: string;
  userEmail?: string | null;
  name?: { firstName?: string | null; lastName?: string | null } | null;
};

export type TaskReminderRun = {
  status: 'DISABLED' | 'SENDER_NOT_FOUND' | 'SENT';
  sent: number;
  followerDigests?: number;
};

export const sendTaskReminders = async (
  client: RecordClient,
  senderEmail: string | undefined,
  now: Date,
): Promise<TaskReminderRun> => {
  const normalizedSenderEmail = senderEmail?.trim().toLowerCase();

  if (!normalizedSenderEmail) {
    return { status: 'DISABLED', sent: 0 };
  }

  const members = await fetchAllPages<MemberNode>(
    client,
    'workspaceMembers',
    {},
    { id: true, userEmail: true, name: { firstName: true, lastName: true } },
  );
  const sender = members.find(
    (member) =>
      member.userEmail?.trim().toLowerCase() === normalizedSenderEmail,
  );

  if (!sender) {
    return { status: 'SENDER_NOT_FOUND', sent: 0 };
  }

  // One extra day covers the rest of today in any time zone; the exact cut is
  // made by computeTaskReminders.
  const tasks = await fetchAllPages<ReminderTask>(
    client,
    'tasks',
    {
      and: [
        { or: [{ status: { neq: 'DONE' } }, { status: { is: 'NULL' } }] },
        { assigneeId: { is: 'NOT_NULL' } },
        { dueAt: { lte: new Date(now.getTime() + DAY_IN_MS).toISOString() } },
      ],
    },
    { id: true, title: true, dueAt: true, assigneeId: true },
  );
  const membersById = new Map(members.map((member) => [member.id, member]));
  let sent = 0;

  for (const reminder of computeTaskReminders(
    tasks,
    now,
    TASK_REMINDER_TIME_ZONE,
  )) {
    const member = membersById.get(reminder.assigneeId);

    if (!member?.userEmail) {
      continue;
    }

    const { subject, body } = buildReminderText({
      reminder,
      firstName: member.name?.firstName,
      timeZone: TASK_REMINDER_TIME_ZONE,
    });

    await client.mutation({
      createReminderEmail: {
        __args: {
          data: {
            name: subject,
            recipient: member.userEmail,
            subject,
            bodyDocument: buildEmailDocument(body),
            senderWorkspaceMemberId: sender.id,
          },
        },
        id: true,
      },
    });
    sent++;
  }

  const { stageOptions } = await loadOpportunityFields(createMetadataClient());
  const followerDigests = await sendFollowerDigests({
    client,
    senderId: sender.id,
    members,
    since: digestSince(now),
    stageLabels: Object.fromEntries(
      stageOptions.map((option) => [option.value, option.label]),
    ),
  });

  return { status: 'SENT', sent, followerDigests };
};
