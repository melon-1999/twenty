import { defineLogicFunction } from 'twenty-sdk/define';
import { applyFormulasToChangedDeals } from '../utils/formula-fields';

export default defineLogicFunction({
  universalIdentifier: '11efe4ee-45bb-4fa4-99cb-f0652c41b725',
  name: 'on-opportunity-changed-formulas',
  description: 'Fills the formula fields of a deal that was created or changed.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.*',
    batchMode: true,
  },
  handler: applyFormulasToChangedDeals,
});
