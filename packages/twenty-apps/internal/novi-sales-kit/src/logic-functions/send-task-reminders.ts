import { defineLogicFunction } from 'twenty-sdk/define';
import { createRecordClient } from '../utils/record-client';
import {
  sendTaskReminders,
  type TaskReminderRun,
} from '../utils/send-task-reminders';
import { TASK_REMINDER_SENDER_EMAIL_VARIABLE } from '../utils/task-reminder-settings';

const handler = (): Promise<TaskReminderRun> =>
  sendTaskReminders(
    createRecordClient(),
    process.env[TASK_REMINDER_SENDER_EMAIL_VARIABLE],
    new Date(),
  );

// 06:00 UTC is 07:00 in winter and 08:00 in summer in Germany.
export default defineLogicFunction({
  universalIdentifier: 'f16452f1-42ba-4d5c-a84c-a7afe1e6a36b',
  name: 'send-task-reminders',
  description:
    'Emails every team member their overdue tasks and the tasks due today, and the changes to the deals they follow, on weekday mornings.',
  timeoutSeconds: 240,
  cronTriggerSettings: { pattern: '0 6 * * 1-5' },
  handler,
});
