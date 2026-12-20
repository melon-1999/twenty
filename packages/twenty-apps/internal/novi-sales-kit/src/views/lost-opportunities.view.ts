import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_LOST_REASON_FIELD_ID } from '../fields/opportunity-lost-reason.field';
import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import { DEAL_STATUS } from '../utils/opportunity-stages';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '618fc82f-0098-459f-933a-295a8478b26b',
  name: 'Lost deals',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconMoodSad',
  position: 11,
  fields: [
    {
      universalIdentifier: 'f5a8e92c-c9f9-4bea-b949-8252e2c06f48',
      fieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '503d442f-63f4-4a65-a0a7-fd55052dcac9',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_LOST_REASON_FIELD_ID,
      position: 1,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '48e3c17f-55eb-4481-8e9a-5947da76be31',
      fieldMetadataUniversalIdentifier: opportunity.fields.amount.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '63e4c7df-c474-4103-8b03-7eab5ebd19c1',
      fieldMetadataUniversalIdentifier: opportunity.fields.company.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '67fb8796-9aed-42ef-88b3-6ef901db8ab2',
      fieldMetadataUniversalIdentifier: opportunity.fields.owner.universalIdentifier,
      position: 4,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '5061dfc8-d33c-4a49-911f-2176e487fd5e',
      fieldMetadataUniversalIdentifier: opportunity.fields.updatedAt.universalIdentifier,
      position: 5,
      isVisible: true,
      size: 160,
    },
  ],
  filters: [
    {
      universalIdentifier: 'be416a86-0c52-459e-9da6-3e6593561048',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
      operand: ViewFilterOperand.IS,
      value: [DEAL_STATUS.LOST],
    },
  ],
});
