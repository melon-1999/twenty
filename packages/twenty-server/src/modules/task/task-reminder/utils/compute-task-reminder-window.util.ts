import { isDefined } from 'twenty-shared/utils';

import { TASK_REMINDER_MAX_WINDOW_MS } from 'src/modules/task/task-reminder/constants/task-reminder-max-window-ms.constant';

export type TaskReminderWindow = { windowStart: Date; windowEnd: Date };

// Each run covers the due dates since the previous run, so a delayed or
// skipped run neither drops a reminder nor sends one twice.
export const computeTaskReminderWindow = ({
  now,
  previousWindowEnd,
}: {
  now: Date;
  previousWindowEnd: string | undefined;
}): TaskReminderWindow | null => {
  const windowEnd = now;
  const earliestWindowStart = new Date(
    windowEnd.getTime() - TASK_REMINDER_MAX_WINDOW_MS,
  );

  // No previous run means a fresh install: start now rather than remind
  // about everything that was due in the last hour.
  if (!isDefined(previousWindowEnd)) {
    return null;
  }

  const previousWindowEndDate = new Date(previousWindowEnd);
  const windowStart =
    previousWindowEndDate > earliestWindowStart
      ? previousWindowEndDate
      : earliestWindowStart;

  return windowStart < windowEnd ? { windowStart, windowEnd } : null;
};
