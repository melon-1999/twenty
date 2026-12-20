import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID } from '../fields/opportunity-needs-follow-up.field';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: '6677ab0a-e379-4136-bdb4-a06e2bcaea39',
  name: 'Needs follow-up',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconAlarm',
  position: 10,
  fields: [
    {
      universalIdentifier: '19567874-cae4-499b-816d-1e2ac2166239',
      fieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '248b2c35-1fc8-4ba5-8d71-b5ca59cae834',
      fieldMetadataUniversalIdentifier: opportunity.fields.stage.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '263d73f0-dc86-4f79-8cbb-45734f8ddc2a',
      fieldMetadataUniversalIdentifier: opportunity.fields.amount.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: 'dc8ece97-4248-4595-a1e2-f042ca8846aa',
      fieldMetadataUniversalIdentifier: opportunity.fields.company.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '63a9ce05-cd1d-4912-80ee-972fdb8d3c23',
      fieldMetadataUniversalIdentifier: opportunity.fields.owner.universalIdentifier,
      position: 4,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '8642adc7-b6cf-4396-82a9-3c6149472d9c',
      fieldMetadataUniversalIdentifier: opportunity.fields.updatedAt.universalIdentifier,
      position: 5,
      isVisible: true,
      size: 160,
    },
  ],
  filters: [
    {
      universalIdentifier: '0ae7f726-1ea8-4b1e-a8ab-097f15a18466',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_NEEDS_FOLLOW_UP_FIELD_ID,
      operand: ViewFilterOperand.IS,
      value: 'true',
    },
  ],
});
