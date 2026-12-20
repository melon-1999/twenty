import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import {
  defineWorkflow,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
} from 'twenty-sdk/define';
import { OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID } from '../fields/opportunity-needs-follow-up.field';

const FIND_OPEN_OPPORTUNITIES_STEP_ID = 'c93a07e3-2d12-4730-89e5-af1818868467';
const FOR_EACH_OPPORTUNITY_STEP_ID = 'e01bb695-b515-4dbf-b0ac-98f077970762';
const CHECK_RECENT_CHANGE_STEP_ID = '3887afc9-9694-4bba-92c3-30c96d7ac229';
const CREATE_TASK_STEP_ID = '73066f31-ba60-4d3c-8483-503e45dd1de8';
const LINK_TASK_STEP_ID = 'bcbdb59e-3367-4fa1-b788-27e72e7cbd14';
const FLAG_OPPORTUNITY_STEP_ID = 'b468a706-c907-4977-9cdf-f05efb62b7c3';

const RECENTLY_CHANGED_FILTER_GROUP_ID = 'ddfd662e-8c24-4116-ac74-18a67dc76c62';

const STALE_AFTER_DAYS = 14;

const { opportunity, task, taskTarget } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

const OPPORTUNITY = `${FOR_EACH_OPPORTUNITY_STEP_ID}.currentItem`;

export default defineWorkflow({
  universalIdentifier: '53c3846f-39e0-4cd4-9ce5-9c25db2fe15a',
  name: 'Liegengebliebene Opportunities markieren',
  version: {
    trigger: {
      universalIdentifier: '63277a61-f925-4c02-80f7-3bc0e7ff8db9',
      name: 'Täglich um 05:00 UTC',
      type: 'CRON',
      settings: { type: 'DAYS', schedule: { day: 1, hour: 5, minute: 0 } },
      nextStepIds: [FIND_OPEN_OPPORTUNITIES_STEP_ID],
    },
    steps: [
      {
        universalIdentifier: FIND_OPEN_OPPORTUNITIES_STEP_ID,
        name: 'Offene, nicht markierte Opportunities suchen',
        type: 'FIND_RECORDS',
        input: {
          objectUniversalIdentifier: opportunity.universalIdentifier,
          limit: 200,
          filter: {
            recordFilters: [
              {
                fieldMetadataUniversalIdentifier:
                  opportunity.fields.stage.universalIdentifier,
                operand: ViewFilterOperand.IS_NOT,
                value: JSON.stringify(['CUSTOMER']),
              },
              {
                fieldMetadataUniversalIdentifier:
                  OPPORTUNITY_DEAL_STATUS_FIELD_ID,
                operand: ViewFilterOperand.IS_NOT,
                value: JSON.stringify(['LOST']),
              },
              {
                fieldMetadataUniversalIdentifier:
                  OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID,
                operand: ViewFilterOperand.IS,
                value: 'false',
              },
            ],
          },
        },
        nextStepIds: [FOR_EACH_OPPORTUNITY_STEP_ID],
      },
      {
        universalIdentifier: FOR_EACH_OPPORTUNITY_STEP_ID,
        name: 'Für jede Opportunity',
        type: 'ITERATOR',
        input: {
          items: `{{${FIND_OPEN_OPPORTUNITIES_STEP_ID}.all}}`,
          initialLoopStepIds: [CHECK_RECENT_CHANGE_STEP_ID],
          shouldContinueOnIterationFailure: true,
        },
        nextStepIds: [],
      },
      // Record filters have no "older than N days" operand, so the age check
      // runs per record: the first branch matches a recent change and does
      // nothing but continue the loop, the else branch handles the stale ones.
      {
        universalIdentifier: CHECK_RECENT_CHANGE_STEP_ID,
        name: 'Kürzlich geändert?',
        type: 'IF_ELSE',
        input: {
          stepFilterGroups: [
            { id: RECENTLY_CHANGED_FILTER_GROUP_ID, logicalOperator: 'OR' },
          ],
          // A PAST window ends at the start of today, hence the second filter.
          stepFilters: [
            {
              id: '42e6fcd1-d844-4a48-a992-2b360afffb91',
              type: 'DATE_TIME',
              stepOutputKey: `{{${OPPORTUNITY}.updatedAt}}`,
              operand: ViewFilterOperand.IS_RELATIVE,
              value: JSON.stringify({
                direction: 'PAST',
                amount: STALE_AFTER_DAYS,
                unit: 'DAY',
              }),
              stepFilterGroupId: RECENTLY_CHANGED_FILTER_GROUP_ID,
            },
            {
              id: 'd42c249d-62c9-475e-9576-ded3b21f7ed6',
              type: 'DATE_TIME',
              stepOutputKey: `{{${OPPORTUNITY}.updatedAt}}`,
              operand: ViewFilterOperand.IS_TODAY,
              value: '',
              stepFilterGroupId: RECENTLY_CHANGED_FILTER_GROUP_ID,
            },
          ],
          branches: [
            {
              id: '00983b34-c130-4d19-8f30-2235a8b88db4',
              filterGroupId: RECENTLY_CHANGED_FILTER_GROUP_ID,
              nextStepIds: [FOR_EACH_OPPORTUNITY_STEP_ID],
            },
            { id: '56093748-c247-4548-b33a-8d32391cf477', nextStepIds: [CREATE_TASK_STEP_ID] },
          ],
        },
        nextStepIds: [],
      },
      {
        universalIdentifier: CREATE_TASK_STEP_ID,
        name: 'Aufgabe zum Nachfassen anlegen',
        type: 'CREATE_RECORD',
        input: {
          objectUniversalIdentifier: task.universalIdentifier,
          objectRecord: {
            title: `Nachfassen: {{${OPPORTUNITY}.name}}`,
            status: 'TODO',
            assigneeId: `{{${OPPORTUNITY}.ownerId}}`,
          },
        },
        nextStepIds: [LINK_TASK_STEP_ID],
      },
      {
        universalIdentifier: LINK_TASK_STEP_ID,
        name: 'Aufgabe mit Opportunity verknüpfen',
        type: 'CREATE_RECORD',
        input: {
          objectUniversalIdentifier: taskTarget.universalIdentifier,
          objectRecord: {
            taskId: `{{${CREATE_TASK_STEP_ID}.id}}`,
            targetOpportunityId: `{{${OPPORTUNITY}.id}}`,
          },
        },
        nextStepIds: [FLAG_OPPORTUNITY_STEP_ID],
      },
      {
        universalIdentifier: FLAG_OPPORTUNITY_STEP_ID,
        name: 'Opportunity markieren',
        type: 'UPDATE_RECORD',
        input: {
          objectUniversalIdentifier: opportunity.universalIdentifier,
          objectRecordId: `{{${OPPORTUNITY}.id}}`,
          objectRecord: { needsFollowUp: true },
          fieldsToUpdate: ['needsFollowUp'],
        },
        nextStepIds: [FOR_EACH_OPPORTUNITY_STEP_ID],
      },
    ],
  },
});
