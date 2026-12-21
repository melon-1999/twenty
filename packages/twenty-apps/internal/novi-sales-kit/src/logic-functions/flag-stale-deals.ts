import { defineLogicFunction } from 'twenty-sdk/define';
import { flagStaleDeals } from '../utils/flag-stale-deals';
import { createRecordClient } from '../utils/record-client';

const handler = async (): Promise<{ flagged: number }> => ({
  flagged: await flagStaleDeals(createRecordClient(), new Date()),
});

export default defineLogicFunction({
  universalIdentifier: 'dbb50347-043f-41d2-b4da-48e51b32d7a2',
  name: 'flag-stale-deals',
  description:
    'Marks open deals without a change for 14 days, or the days set per stage, and gives the owner a follow-up task.',
  timeoutSeconds: 240,
  cronTriggerSettings: { pattern: '0 5 * * *' },
  handler,
});
