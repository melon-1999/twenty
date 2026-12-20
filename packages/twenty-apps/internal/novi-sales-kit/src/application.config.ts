import { defineApplication } from 'twenty-sdk/define';

export const APPLICATION_UNIVERSAL_IDENTIFIER =
  '456de121-89b2-438c-a2d7-558a4ccf164b';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: 'Sales Kit',
  description:
    'Leads with conversion to opportunities, on top of the standard CRM objects',
});
