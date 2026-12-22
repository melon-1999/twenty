import { defineLogicFunction } from 'twenty-sdk/define';
import { createRecordClient } from '../utils/record-client';
import { remindOfInspections } from '../utils/remind-of-inspections';

const handler = async (): Promise<{ tasks: number }> => ({
  tasks: await remindOfInspections(createRecordClient(), new Date()),
});

export default defineLogicFunction({
  universalIdentifier: '4f75c552-2083-475a-a4bc-67558fd69443',
  name: 'remind-of-inspections',
  description:
    'Creates one task per customer when devices are due for inspection within 30 days.',
  timeoutSeconds: 240,
  cronTriggerSettings: { pattern: '30 5 * * *' },
  handler,
});
