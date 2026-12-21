import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_PROBABILITY_FIELD_ID } from '../fields/opportunity-probability.field';
import { OPPORTUNITY_WEIGHTED_AMOUNT_FIELD_ID } from '../fields/opportunity-weighted-amount.field';
import { PIPELINE_ON_OPPORTUNITY_ID } from '../fields/pipeline-on-opportunity.field';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '85fbd3cf-825b-4410-82a2-b6e8bcc3e4b8',
  name: 'Forecast',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconTrendingUp',
  position: 13,
  fields: [
    {
      universalIdentifier: '97a061aa-0673-416f-9ddf-6f6add828477',
      fieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '9c5fb2bf-7541-4588-89c6-b57ea4e580ab',
      fieldMetadataUniversalIdentifier: opportunity.fields.closeDate.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '2df87da6-738b-4e58-9add-19c28bb25cad',
      fieldMetadataUniversalIdentifier: opportunity.fields.stage.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '7222f8dc-fdcb-4d4d-8f71-08f4f7a7f55d',
      fieldMetadataUniversalIdentifier: opportunity.fields.amount.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'c4d9a274-1422-4b00-b014-b2d0f31a918b',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_PROBABILITY_FIELD_ID,
      position: 4,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: 'a7322445-93ff-49fb-872d-2c1482865790',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_WEIGHTED_AMOUNT_FIELD_ID,
      position: 5,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '129d53e1-9fb4-4d2e-b026-b078f8f89d9b',
      fieldMetadataUniversalIdentifier: opportunity.fields.owner.universalIdentifier,
      position: 6,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'e4c800b7-a6e6-40cb-9ce6-60c28438117b',
      fieldMetadataUniversalIdentifier: PIPELINE_ON_OPPORTUNITY_ID,
      position: 7,
      isVisible: true,
      size: 160,
    },
  ],
  filters: [
    {
      universalIdentifier: 'f7d78507-a9fe-459e-a829-aec627d71604',
      fieldMetadataUniversalIdentifier:
        opportunity.fields.stage.universalIdentifier,
      operand: ViewFilterOperand.IS_NOT,
      value: ['CUSTOMER'],
    },
    {
      universalIdentifier: 'c0e0a01e-a1b8-4d2c-8f4b-5ae2149123e0',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
      operand: ViewFilterOperand.IS,
      value: ['OPEN'],
    },
  ],
});
