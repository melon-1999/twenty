import { defineLogicFunction } from 'twenty-sdk/define';
import { applyFormulasToAllDeals } from '../utils/formula-fields';

export default defineLogicFunction({
  universalIdentifier: '1c88b5a0-1eb3-4719-8d21-6bb3f1f9da1c',
  name: 'on-formula-field-changed',
  description: 'Fills a changed formula field on every deal and reports formula errors.',
  timeoutSeconds: 300,
  databaseEventTriggerSettings: {
    eventName: 'formulaField.updated',
    updatedFields: ['targetField', 'formula', 'isActive'],
    batchMode: true,
  },
  handler: applyFormulasToAllDeals,
});
