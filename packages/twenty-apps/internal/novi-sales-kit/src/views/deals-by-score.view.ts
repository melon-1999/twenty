import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_ACTIVITY_STATUS_FIELD_ID } from '../fields/opportunity-activity-status.field';
import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import { OPPORTUNITY_SCORE_RATING_FIELD_ID } from '../fields/opportunity-score-rating.field';
import { OPPORTUNITY_SCORE_FIELD_ID } from '../fields/opportunity-score.field';
import { DEAL_STATUS } from '../utils/opportunity-stages';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

const COLUMNS = [
  ['29bdedb5-411f-43bb-bb8f-0618ea0c633d', opportunity.fields.name.universalIdentifier, 220],
  ['d51b5f70-a85b-4dd3-834c-e071ef4e7ae4', OPPORTUNITY_SCORE_FIELD_ID, 100],
  ['5b9cdd9e-dc3e-4963-8eb9-20dbf10750e1', OPPORTUNITY_SCORE_RATING_FIELD_ID, 120],
  ['3686e03e-74b2-4bff-bd0e-47b335789764', opportunity.fields.stage.universalIdentifier, 150],
  ['4772cbf9-2ba8-44c6-8d7e-5a29d1406809', opportunity.fields.amount.universalIdentifier, 150],
  ['adb9e021-1d96-42fc-9ac7-67e55979f634', opportunity.fields.closeDate.universalIdentifier, 150],
  ['5ea8aaaa-c629-4a81-91c4-2cdcc5b4f9cc', OPPORTUNITY_ACTIVITY_STATUS_FIELD_ID, 150],
  ['9accf3c3-d1b3-49fd-ab3e-54e77057a6fe', opportunity.fields.owner.universalIdentifier, 160],
] as const;

export default defineView({
  universalIdentifier: 'c08e28cf-3f99-435d-93d1-32f6b05aa36c',
  name: 'By score',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.TABLE,
  icon: 'IconFlame',
  position: 14,
  fields: COLUMNS.map(([universalIdentifier, fieldMetadataUniversalIdentifier, size], position) => ({
    universalIdentifier,
    fieldMetadataUniversalIdentifier,
    position,
    isVisible: true,
    size,
  })),
  filters: [
    {
      universalIdentifier: '9b6574bc-e1dc-42f1-a608-5afe9d2f1b6c',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
      operand: ViewFilterOperand.IS,
      value: [DEAL_STATUS.OPEN],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'e77c1fca-ac8a-4a87-ac3f-32dc1305fadb',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_SCORE_FIELD_ID,
      direction: ViewSortDirection.DESC,
    },
  ],
});
