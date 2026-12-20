import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_BILLING_INTERVAL_FIELD_ID } from '../fields/opportunity-billing-interval.field';
import { OPPORTUNITY_CONTRACT_TERM_MONTHS_FIELD_ID } from '../fields/opportunity-contract-term-months.field';
import { OPPORTUNITY_RECURRING_AMOUNT_FIELD_ID } from '../fields/opportunity-recurring-amount.field';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '1f632e23-f3d0-4792-92c7-e3e1ff282ca5',
  name: 'Recurring revenue',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconRepeat',
  position: 11,
  fields: [
    {
      universalIdentifier: '92beb012-6d27-40c4-b39b-fecadb7d6217',
      fieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '98a94a40-136a-4505-9339-9cab5b89942e',
      fieldMetadataUniversalIdentifier: opportunity.fields.company.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'caa44f34-cac8-4d6c-a852-870b8ada82fa',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_RECURRING_AMOUNT_FIELD_ID,
      position: 2,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'da386b61-c323-43f5-87e2-370d49600bfc',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_BILLING_INTERVAL_FIELD_ID,
      position: 3,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '995deb44-e0b7-4c24-a7bd-9c2eab7713a4',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_CONTRACT_TERM_MONTHS_FIELD_ID,
      position: 4,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '1dcc5f5b-70cb-4266-8738-58130ff561b0',
      fieldMetadataUniversalIdentifier: opportunity.fields.stage.universalIdentifier,
      position: 5,
      isVisible: true,
      size: 140,
    },
  ],
  filters: [
    {
      universalIdentifier: '291f9c09-a0b4-48c3-9ccb-9d517c0f0c0c',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_BILLING_INTERVAL_FIELD_ID,
      operand: ViewFilterOperand.IS_NOT_EMPTY,
      value: '',
    },
  ],
});
