import { defineLogicFunction } from 'twenty-sdk/define';
import { applyFormulasToAllDeals } from '../utils/formula-fields';

// Formulas over dates change with time even when no deal is edited.
export default defineLogicFunction({
  universalIdentifier: '646b9082-4c6d-42f1-8bab-99296937f00f',
  name: 'recompute-formula-fields',
  description: 'Fills the formula fields of every deal again, nightly.',
  timeoutSeconds: 300,
  cronTriggerSettings: { pattern: '20 4 * * *' },
  handler: applyFormulasToAllDeals,
});
