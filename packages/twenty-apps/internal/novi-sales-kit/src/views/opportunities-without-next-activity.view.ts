import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_NEXT_ACTIVITY_AT_FIELD_ID } from '../fields/opportunity-next-activity-at.field';
import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import { DEAL_STATUS } from '../utils/opportunity-stages';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '3e895cd5-c65c-4ff8-916d-b7ea4ba47094',
  name: 'No next activity',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconAlertTriangle',
  position: 8,
  fields: [
    {
      universalIdentifier: '957acb9b-a6a8-437f-8e9c-9b29c20dab1a',
      fieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '2738ff7b-8e0a-43f2-9aef-8e9b1fe3a6a4',
      fieldMetadataUniversalIdentifier: opportunity.fields.stage.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '64aafb16-71f2-44ac-9560-ba4007bcfaed',
      fieldMetadataUniversalIdentifier: opportunity.fields.amount.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '7b300477-144c-4ae6-bc80-a55dc86e2244',
      fieldMetadataUniversalIdentifier: opportunity.fields.company.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'cbbd83f5-afea-4d03-baa8-a8aeb400ba39',
      fieldMetadataUniversalIdentifier: opportunity.fields.owner.universalIdentifier,
      position: 4,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '2f0498c5-53a1-4ac9-b1a9-a3d4dcb7bd4e',
      fieldMetadataUniversalIdentifier: opportunity.fields.updatedAt.universalIdentifier,
      position: 5,
      isVisible: true,
      size: 160,
    },
  ],
  filters: [
    {
      universalIdentifier: '9c066e31-fb39-4fc6-9581-2bfdf0f57b13',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
      operand: ViewFilterOperand.IS,
      value: [DEAL_STATUS.OPEN],
    },
    {
      universalIdentifier: '67f16326-b65f-4437-936d-2f8826ed6f20',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_NEXT_ACTIVITY_AT_FIELD_ID,
      operand: ViewFilterOperand.IS_EMPTY,
      value: '',
    },
  ],
});
