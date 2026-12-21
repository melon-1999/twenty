import { defineLogicFunction } from 'twenty-sdk/define';
import { createRecordClient } from '../utils/record-client';
import {
  parseStaleLeadDays,
  refreshStaleLeads,
  STALE_LEAD_DAYS_VARIABLE,
} from '../utils/stale-leads';

const handler = async (): Promise<{ changed: number }> => ({
  changed: await refreshStaleLeads(
    createRecordClient(),
    parseStaleLeadDays(process.env[STALE_LEAD_DAYS_VARIABLE]),
    new Date(),
  ),
});

export default defineLogicFunction({
  universalIdentifier: 'f7332399-2896-401a-a933-caf01fd58ab0',
  name: 'refresh-stale-leads',
  description:
    'Keeps the last activity of leads current and marks open leads without activity as stale.',
  timeoutSeconds: 180,
  cronTriggerSettings: { pattern: '10 * * * *' },
  handler,
});
