import { defineLogicFunction } from 'twenty-sdk/define';
import { deleteOldNotifications } from '../utils/notifications';
import { createRecordClient } from '../utils/record-client';

const handler = async (): Promise<{ deleted: number }> => ({
  deleted: await deleteOldNotifications(createRecordClient(), new Date()),
});

export default defineLogicFunction({
  universalIdentifier: '62da14cb-d418-400c-9cb2-f2ff5856b7ca',
  name: 'delete-old-notifications',
  description:
    'Deletes notifications read more than 30 days ago and unread ones older than 90 days.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '40 4 * * *' },
  handler,
});
