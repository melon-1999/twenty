import {
  AggregateOperations,
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import { OPPORTUNITY_ACTIVITY_STATUS_FIELD_ID } from '../fields/opportunity-activity-status.field';
import { OPPORTUNITY_DEAL_STATUS_FIELD_ID } from '../fields/opportunity-deal-status.field';
import { OPPORTUNITY_REPLY_STATUS_FIELD_ID } from '../fields/opportunity-reply-status.field';
import { OPPORTUNITY_NEXT_ACTIVITY_AT_FIELD_ID } from '../fields/opportunity-next-activity-at.field';
import { DEAL_STATUS } from '../utils/opportunity-stages';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

export default defineView({
  universalIdentifier: 'bafb0e30-6c2e-41ad-8005-9587550e7f45',
  name: 'Open deals',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.KANBAN,
  icon: 'IconLayoutKanban',
  position: 9,
  mainGroupByFieldMetadataUniversalIdentifier:
    opportunity.fields.stage.universalIdentifier,
  kanbanAggregateOperation: AggregateOperations.SUM,
  kanbanAggregateOperationFieldMetadataUniversalIdentifier:
    opportunity.fields.amount.universalIdentifier,
  fields: [
    {
      universalIdentifier: '41676fc9-a9a2-4ef3-988a-110cf91731c9',
      fieldMetadataUniversalIdentifier:
        opportunity.fields.name.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '378b5b88-4521-4df9-b9ec-65cbb0a340f9',
      fieldMetadataUniversalIdentifier:
        opportunity.fields.closeDate.universalIdentifier,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '2353135e-3ca4-44d0-8d66-d493e9bdb1bb',
      fieldMetadataUniversalIdentifier:
        opportunity.fields.company.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '42cbca25-7246-499a-a91e-390f8e8dcdcc',
      fieldMetadataUniversalIdentifier:
        opportunity.fields.amount.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: 'f547dd5d-6500-4079-8148-d19a5165b421',
      fieldMetadataUniversalIdentifier:
        opportunity.fields.owner.universalIdentifier,
      position: 4,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '9b0ce03f-5da9-47ab-8e88-5f939f05d7d4',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_NEXT_ACTIVITY_AT_FIELD_ID,
      position: 5,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'b45a9010-22e6-42e3-836a-c507550ffbf8',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_ACTIVITY_STATUS_FIELD_ID,
      position: 6,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '9d324ad2-fc1d-4402-9abc-b0a11e4a2727',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_REPLY_STATUS_FIELD_ID,
      position: 7,
      isVisible: true,
      size: 120,
    },
  ],
  groups: [
    {
      universalIdentifier: '88b73c18-1d49-41a0-964a-ecac491f4b95',
      fieldValue: 'NEW',
      position: 0,
      isVisible: true,
    },
    {
      universalIdentifier: '425e6aaa-42ff-4b57-b3e6-0bacedc70b37',
      fieldValue: 'SCREENING',
      position: 1,
      isVisible: true,
    },
    {
      universalIdentifier: 'f2889d54-901a-41b8-89cc-ef4bc7813036',
      fieldValue: 'MEETING',
      position: 2,
      isVisible: true,
    },
    {
      universalIdentifier: 'c2fa96b5-1b8f-4856-a9ea-9866f1d5f38f',
      fieldValue: 'PROPOSAL',
      position: 3,
      isVisible: true,
    },
    {
      universalIdentifier: '894fde0c-3ff2-481c-8c88-9686b610f29a',
      fieldValue: 'CUSTOMER',
      position: 4,
      isVisible: false,
    },
  ],
  filters: [
    {
      universalIdentifier: '720198c8-5f95-40cb-966e-9d1e7b37d4d9',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_DEAL_STATUS_FIELD_ID,
      operand: ViewFilterOperand.IS,
      value: [DEAL_STATUS.OPEN],
    },
  ],
});
