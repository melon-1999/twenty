import { defineLogicFunction } from 'twenty-sdk/define';
import { convertLead, type LeadConversion } from '../utils/convert-lead';

export const CONVERT_LEAD_FUNCTION_UNIVERSAL_IDENTIFIER =
  '2276ea55-6a36-45c3-b60b-c96c7ccacc27';

const handler = ({ leadId }: { leadId: string }): Promise<LeadConversion> =>
  convertLead(leadId);

export default defineLogicFunction({
  universalIdentifier: CONVERT_LEAD_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'convert-lead',
  description:
    'Turns a lead into a deal with its person and company, reusing a person who already has the email address.',
  timeoutSeconds: 60,
  workflowActionTriggerSettings: {
    label: 'Lead umwandeln',
    icon: 'IconTargetArrow',
    inputSchema: [
      { type: 'object', properties: { leadId: { type: 'string' } } },
    ],
    outputSchema: [
      {
        type: 'object',
        properties: {
          personId: { type: 'string' },
          companyId: { type: 'string' },
          opportunityId: { type: 'string' },
        },
      },
    ],
  },
  handler,
});
