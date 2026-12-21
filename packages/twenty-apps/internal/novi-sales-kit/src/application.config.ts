import { defineApplication, FieldType } from 'twenty-sdk/define';
import { STALE_LEAD_DAYS_VARIABLE } from './utils/stale-leads';
import { TASK_REMINDER_SENDER_EMAIL_VARIABLE } from './utils/task-reminder-settings';

export const APPLICATION_UNIVERSAL_IDENTIFIER =
  '456de121-89b2-438c-a2d7-558a4ccf164b';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: 'Sales Kit',
  description:
    'Leads with conversion to opportunities, on top of the standard CRM objects',
  applicationVariables: {
    [TASK_REMINDER_SENDER_EMAIL_VARIABLE]: {
      universalIdentifier: '649e833f-f699-42e7-994d-a088ab45b11c',
      label: 'Task reminder sender',
      description:
        'Email address of the team member whose mailbox sends the daily task reminders. Leave empty to send no reminders.',
      type: FieldType.TEXT,
      isSecret: false,
      value: '',
    },
    [STALE_LEAD_DAYS_VARIABLE]: {
      universalIdentifier: '340d5e67-b756-4793-a22e-f79a2c38c5b5',
      label: 'Days until a lead is stale',
      description:
        'Open leads without activity for this many days are marked as stale. Leave empty or 0 to mark none.',
      type: FieldType.TEXT,
      isSecret: false,
      value: '14',
    },
  },
});
