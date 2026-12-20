import { definePostInstallLogicFunction } from 'twenty-sdk/define';
import { setupDeals } from '../utils/setup-deals';

export default definePostInstallLogicFunction({
  universalIdentifier: '3708dbe4-663a-435b-8bb2-64b7f24e48e3',
  name: 'setup-opportunity-stages',
  description:
    'Gives stages and the opportunity object German labels and marks deals in the won stage as won.',
  timeoutSeconds: 60,
  shouldRunOnVersionUpgrade: true,
  handler: setupDeals,
});
