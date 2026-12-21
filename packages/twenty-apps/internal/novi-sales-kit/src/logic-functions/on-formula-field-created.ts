import { defineLogicFunction } from 'twenty-sdk/define';
import { applyFormulasToAllDeals } from '../utils/formula-fields';

export default defineLogicFunction({
  universalIdentifier: '541ee939-9527-4f46-a3f7-4ebd9882908e',
  name: 'on-formula-field-created',
  description: 'Fills a new formula field on every deal and reports formula errors.',
  timeoutSeconds: 300,
  databaseEventTriggerSettings: {
    eventName: 'formulaField.created',
    batchMode: true,
  },
  handler: applyFormulasToAllDeals,
});
