import { defineLogicFunction } from 'twenty-sdk/define';
import { advanceSequences } from '../utils/advance-sequences';
import { createRecordClient } from '../utils/record-client';

const handler = async (): Promise<void> => {
  await advanceSequences(createRecordClient());
};

export default defineLogicFunction({
  universalIdentifier: '83fa523d-c080-43da-acb7-33fc861fc873',
  name: 'advance-sequences',
  description:
    'Stops sequences for people who replied and hands over the emails that are due.',
  timeoutSeconds: 240,
  cronTriggerSettings: { pattern: '*/15 * * * *' },
  handler,
});
