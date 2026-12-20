import { defineLogicFunction } from 'twenty-sdk/define';
import { setupDeals } from '../utils/setup-deals';

// The install step only runs for a packaged install, so the nightly run
// covers instances that got the kit through a sync.
export default defineLogicFunction({
  universalIdentifier: '36d4ad0a-8dfd-4ee0-b1db-80803709fbe3',
  name: 'setup-deals',
  description:
    'Gives stages and the opportunity object German labels and marks deals in the won stage as won.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '15 4 * * *' },
  handler: setupDeals,
});
