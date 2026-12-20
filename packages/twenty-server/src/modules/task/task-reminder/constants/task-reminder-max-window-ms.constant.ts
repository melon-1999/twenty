// After an outage the reminders of the last hour are still worth sending,
// older ones would only be noise.
export const TASK_REMINDER_MAX_WINDOW_MS = 60 * 60 * 1000;
