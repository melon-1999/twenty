import { defineWorkflow } from 'twenty-sdk/define';
import { CONVERT_LEAD_FUNCTION_UNIVERSAL_IDENTIFIER } from '../logic-functions/convert-lead';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead.object';

const CONVERT_LEAD_STEP_ID = '154464dd-eeba-4319-ba6a-8e32832899d0';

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
      nextStepIds: [CONVERT_LEAD_STEP_ID],
    },
    steps: [
      {
        universalIdentifier: CONVERT_LEAD_STEP_ID,
        name: 'Lead umwandeln',
        type: 'LOGIC_FUNCTION',
        logicFunctionUniversalIdentifier:
          CONVERT_LEAD_FUNCTION_UNIVERSAL_IDENTIFIER,
        input: { leadId: '{{trigger.id}}' },
        nextStepIds: [],
      },
    ],
  },
});
