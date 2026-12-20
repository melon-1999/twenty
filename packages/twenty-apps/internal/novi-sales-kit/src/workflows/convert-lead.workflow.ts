import {
  defineWorkflow,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead.object';

const LOAD_LEAD_STEP_ID = '8d9bf157-2cb1-4d71-8e1b-6f27934daff9';
const CREATE_COMPANY_STEP_ID = '8ae6060a-2fc8-41bc-9f8d-52cc98904bff';
const CREATE_PERSON_STEP_ID = 'b9e1391a-0766-47cd-a915-61bb6c98e985';
const CREATE_OPPORTUNITY_STEP_ID = '31ecf09f-d7fc-46b0-8b18-940f79dd910e';
const MARK_LEAD_CONVERTED_STEP_ID = '9d36268c-3363-48d6-a0ee-ac1918fdf552';

const LEAD = LOAD_LEAD_STEP_ID;

export default defineWorkflow({
  universalIdentifier: 'e7f2d16c-70f3-4a1b-b265-05bf4bfa3bf6',
  name: 'Lead umwandeln',
  version: {
    trigger: {
      universalIdentifier: 'b7460b7b-33f3-4605-afe9-1fee0d917792',
      name: 'Am Lead starten',
      type: 'MANUAL',
      settings: {
        availability: {
          type: 'SINGLE_RECORD',
          objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
        },
        icon: 'IconTargetArrow',
        isPinned: true,
      },
      nextStepIds: [LOAD_LEAD_STEP_ID],
    },
    steps: [
      // The manual trigger only carries the fields the current view loaded.
      // Rewriting the name is a no-op whose output is the complete lead; a
      // find-by-id step cannot be used because an app workflow cannot
      // reference the system fields of its own objects.
      {
        universalIdentifier: LOAD_LEAD_STEP_ID,
        name: 'Lead laden',
        type: 'UPDATE_RECORD',
        input: {
          objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
          objectRecordId: '{{trigger.id}}',
          objectRecord: { name: '{{trigger.name}}' },
          fieldsToUpdate: ['name'],
        },
        nextStepIds: [CREATE_COMPANY_STEP_ID],
      },
      {
        universalIdentifier: CREATE_COMPANY_STEP_ID,
        name: 'Firma anlegen',
        type: 'CREATE_RECORD',
        input: {
          objectUniversalIdentifier:
            STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
          objectRecord: { name: `{{${LEAD}.companyName}}` },
        },
        nextStepIds: [CREATE_PERSON_STEP_ID],
      },
      {
        universalIdentifier: CREATE_PERSON_STEP_ID,
        name: 'Person anlegen',
        type: 'CREATE_RECORD',
        input: {
          objectUniversalIdentifier:
            STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
          objectRecord: {
            name: {
              firstName: `{{${LEAD}.firstName}}`,
              lastName: `{{${LEAD}.lastName}}`,
            },
            emails: { primaryEmail: `{{${LEAD}.email.primaryEmail}}` },
            companyId: `{{${CREATE_COMPANY_STEP_ID}.id}}`,
          },
        },
        nextStepIds: [CREATE_OPPORTUNITY_STEP_ID],
      },
      {
        universalIdentifier: CREATE_OPPORTUNITY_STEP_ID,
        name: 'Opportunity anlegen',
        type: 'CREATE_RECORD',
        input: {
          objectUniversalIdentifier:
            STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity
              .universalIdentifier,
          objectRecord: {
            name: `{{${LEAD}.name}}`,
            stage: 'NEW',
            companyId: `{{${CREATE_COMPANY_STEP_ID}.id}}`,
            pointOfContactId: `{{${CREATE_PERSON_STEP_ID}.id}}`,
            ownerId: `{{${LEAD}.ownerId}}`,
          },
        },
        nextStepIds: [MARK_LEAD_CONVERTED_STEP_ID],
      },
      {
        universalIdentifier: MARK_LEAD_CONVERTED_STEP_ID,
        name: 'Lead als umgewandelt markieren',
        type: 'UPDATE_RECORD',
        input: {
          objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
          objectRecordId: '{{trigger.id}}',
          objectRecord: {
            status: 'CONVERTED',
            opportunityId: `{{${CREATE_OPPORTUNITY_STEP_ID}.id}}`,
          },
          fieldsToUpdate: ['status', 'opportunityId'],
        },
        nextStepIds: [],
      },
    ],
  },
});
