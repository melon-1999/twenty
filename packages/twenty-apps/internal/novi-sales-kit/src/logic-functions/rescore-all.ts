import { defineLogicFunction } from 'twenty-sdk/define';
import { rescoreAll } from '../utils/recompute-scores';

export default defineLogicFunction({
  universalIdentifier: 'c12974b8-d955-4b79-b3f8-3e4fc0b152df',
  name: 'rescore-all',
  description: 'Recomputes score and rating of all leads and deals.',
  timeoutSeconds: 300,
  cronTriggerSettings: { pattern: '50 3 * * *' },
  handler: rescoreAll,
});
