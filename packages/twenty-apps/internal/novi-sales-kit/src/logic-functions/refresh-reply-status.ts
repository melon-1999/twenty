import { defineLogicFunction } from 'twenty-sdk/define';
import { createRecordClient } from '../utils/record-client';
import { refreshReplyStatus } from '../utils/reply-status';

// Synced emails do not touch the deal, so the check runs on a clock.
const handler = async (): Promise<{ changed: number }> => ({
  changed: await refreshReplyStatus(createRecordClient(), new Date()),
});

export default defineLogicFunction({
  universalIdentifier: 'd291121b-648a-4960-b8d0-73d5015f2b98',
  name: 'refresh-reply-status',
  description:
    'Marks open deals whose contact person is waiting for an answer to an email.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '*/15 * * * *' },
  handler,
});
