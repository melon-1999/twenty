import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import { OPPORTUNITY_LOST_REASON_FIELD_ID } from '../fields/opportunity-lost-reason.field';
import { DEAL_STATUS } from '../utils/opportunity-stages';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

const COLUMNS = [
  ['5c1ed529-046c-49f3-9a10-a329a043f5e8', opportunity.fields.name.universalIdentifier, 220],
  ['3b6a8ea5-d9fb-4d46-829c-7cc7d36bb1b7', OPPORTUNITY_DEAL_STATUS_FIELD_ID, 120],
  ['29d9a653-653b-42fb-9e00-639fff60fbd2', opportunity.fields.amount.universalIdentifier, 150],
  ['a559462c-de55-45fe-b4d4-1fa2c15c9271', opportunity.fields.closeDate.universalIdentifier, 150],
  ['72f33daa-dd68-4eab-bca2-af7b68adae86', OPPORTUNITY_LOST_REASON_FIELD_ID, 150],
  ['6790808b-d87e-4a11-951f-65ea9579c63d', opportunity.fields.company.universalIdentifier, 180],
  ['28c283e2-300f-43ea-b42f-8c7c9a2a5a83', opportunity.fields.owner.universalIdentifier, 160],
] as const;

export default defineView({
  universalIdentifier: '965699c3-bb81-4108-9ba8-7e35c9d5d1d3',
  name: 'Archive',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconArchive',
  position: 15,
  fields: COLUMNS.map(([universalIdentifier, fieldMetadataUniversalIdentifier, size], position) => ({
    universalIdentifier,
    fieldMetadataUniversalIdentifier,
    position,
    isVisible: true,
    size,
  })),
  filters: [
    {
      universalIdentifier: '733065ff-9e24-4bae-bc38-830743cc0395',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
      operand: ViewFilterOperand.IS,
      value: [DEAL_STATUS.WON, DEAL_STATUS.LOST],
    },
  ],
  sorts: [
    {
      universalIdentifier: '22a1de0d-1e73-4bbf-b8f9-184b684bd770',
      fieldMetadataUniversalIdentifier: opportunity.fields.closeDate.universalIdentifier,
      direction: ViewSortDirection.DESC,
    },
  ],
});
