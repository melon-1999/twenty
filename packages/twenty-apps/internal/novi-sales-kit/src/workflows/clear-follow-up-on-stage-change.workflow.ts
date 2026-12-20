import {
  defineWorkflow,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

const CLEAR_FLAG_STEP_ID = '942cfd12-4450-4a39-8d6f-7d62792621ac';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineWorkflow({
  universalIdentifier: '37e98e4a-7dac-4fa1-be6a-fd58fc46968f',
  name: 'Nachfass-Markierung bei Stufenwechsel entfernen',
  version: {
    trigger: {
      universalIdentifier: '453f0474-fd74-4c7b-a43a-f699420e1829',
      name: 'Stufe einer Opportunity geändert',
      type: 'DATABASE_EVENT',
      settings: {
        objectUniversalIdentifier: opportunity.universalIdentifier,
        action: 'updated',
        fieldUniversalIdentifiers: [
          opportunity.fields.stage.universalIdentifier,
        ],
      },
      nextStepIds: [CLEAR_FLAG_STEP_ID],
    },
    steps: [
      {
        universalIdentifier: CLEAR_FLAG_STEP_ID,
        name: 'Markierung entfernen',
        type: 'UPDATE_RECORD',
        input: {
          objectUniversalIdentifier: opportunity.universalIdentifier,
          objectRecordId: '{{trigger.properties.after.id}}',
          objectRecord: { needsFollowUp: false },
          fieldsToUpdate: ['needsFollowUp'],
        },
        nextStepIds: [],
      },
    ],
  },
});
