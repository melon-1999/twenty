import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEAL_STATUS } from '../utils/opportunity-stages';

export const OPPORTUNITY_DEAL_STATUS_FIELD_ID =
  '6d7fce0b-232b-4efe-a01f-2607d549938f';

export const DEAL_STATUS_OPTIONS = [
  {
    id: '6ae10304-85d4-48bb-8d30-764525da9b0f',
    value: DEAL_STATUS.OPEN,
    label: 'Offen',
    position: 0,
    color: 'blue',
  },
  {
    id: 'ce7a9ace-d5d5-4815-9554-2a66aa8ee4b1',
    value: DEAL_STATUS.WON,
    label: 'Gewonnen',
    position: 1,
    color: 'green',
  },
  {
    id: '2350d415-71ea-4535-8ea3-173d85f4682a',
    value: DEAL_STATUS.LOST,
    label: 'Verloren',
    position: 2,
    color: 'red',
  },
] as const;

export default defineField({
  universalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'dealStatus',
  label: 'Deal status',
  description: 'Whether the deal is open, won or lost',
  icon: 'IconFlag',
  isNullable: true,
  defaultValue: "'OPEN'",
  options: [...DEAL_STATUS_OPTIONS],
});
