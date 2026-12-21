import { getZonedParts } from '../booking/zoned-time';

export type ReminderTask = {
  id: string;
  title?: string | null;
  dueAt?: string | null;
  assigneeId?: string | null;
};

export type TaskReminder = {
  assigneeId: string;
  overdue: ReminderTask[];
  dueToday: ReminderTask[];
};

const toLocalIsoDate = (date: Date, timeZone: string): string => {
  const { year, month, day } = getZonedParts(date, timeZone);

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

const byDueAt = (left: ReminderTask, right: ReminderTask): number =>
  (left.dueAt ?? '').localeCompare(right.dueAt ?? '');

// Days are compared in the team's time zone, so a task due at 00:30 local
// time counts for that day and not the day before.
export const computeTaskReminders = (
  tasks: ReminderTask[],
  now: Date,
  timeZone: string,
): TaskReminder[] => {
  const today = toLocalIsoDate(now, timeZone);
  const remindersByAssignee = new Map<string, TaskReminder>();

  for (const task of tasks) {
    if (!task.assigneeId || !task.dueAt) {
      continue;
    }

    const dueDay = toLocalIsoDate(new Date(task.dueAt), timeZone);

    if (dueDay > today) {
      continue;
    }

    const reminder = remindersByAssignee.get(task.assigneeId) ?? {
      assigneeId: task.assigneeId,
      overdue: [],
      dueToday: [],
    };

    (dueDay < today ? reminder.overdue : reminder.dueToday).push(task);
    remindersByAssignee.set(task.assigneeId, reminder);
  }

  return [...remindersByAssignee.values()].map((reminder) => ({
    ...reminder,
    overdue: reminder.overdue.sort(byDueAt),
    dueToday: reminder.dueToday.sort(byDueAt),
  }));
};

const MAX_LISTED_TASKS = 30;

const formatTaskLine = (
  task: ReminderTask,
  dateFormat: Intl.DateTimeFormat,
): string =>
  `- ${task.title?.trim() || 'Ohne Titel'} (fällig ${dateFormat.format(new Date(task.dueAt ?? ''))})`;

const formatSection = (
  heading: string,
  tasks: ReminderTask[],
  dateFormat: Intl.DateTimeFormat,
): string[] =>
  tasks.length === 0
    ? []
    : [
        `${heading} (${tasks.length}):`,
        ...tasks.slice(0, MAX_LISTED_TASKS).map((task) => formatTaskLine(task, dateFormat)),
        ...(tasks.length > MAX_LISTED_TASKS
          ? [`- und ${tasks.length - MAX_LISTED_TASKS} weitere`]
          : []),
        '',
      ];

export const buildReminderText = ({
  reminder,
  firstName,
  timeZone,
}: {
  reminder: TaskReminder;
  firstName: string | null | undefined;
  timeZone: string;
}): { subject: string; body: string } => {
  const dateFormat = new Intl.DateTimeFormat('de-DE', {
    timeZone,
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const subjectParts = [
    reminder.dueToday.length > 0 ? `${reminder.dueToday.length} heute fällig` : '',
    reminder.overdue.length > 0 ? `${reminder.overdue.length} überfällig` : '',
  ].filter(Boolean);

  return {
    subject: `Ihre Aufgaben: ${subjectParts.join(', ')}`,
    body: [
      firstName ? `Guten Morgen ${firstName},` : 'Guten Morgen,',
      '',
      ...formatSection('Überfällig', reminder.overdue, dateFormat),
      ...formatSection('Heute fällig', reminder.dueToday, dateFormat),
      'Diese Erinnerung kommt jeden Werktag aus Novi CRM.',
    ].join('\n'),
  };
};
