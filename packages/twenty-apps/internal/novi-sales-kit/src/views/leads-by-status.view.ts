import { defineView, ViewType } from 'twenty-sdk/define';
import {
  LEAD_STALE_SINCE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STATUS_OPTIONS,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead.object';
import { OWNER_ON_LEAD_ID } from '../fields/owner-on-lead.field';

export const LEADS_BY_STATUS_VIEW_ID = '631cfba5-ee71-43d7-92a3-e68968d155d3';

const GROUP_IDS = [
  '53332281-70fe-4f14-929f-54b3f010a4a7',
  '6fb3aca0-030d-454f-a261-201a6631f171',
  '36b2a1d7-c11f-4a28-ae88-b591eaa3151f',
  '99f3dd97-40bd-4efb-b112-b4c9867dc955',
  '1614df7c-153d-4992-8063-1c8df53a721c',
];

export default defineView({
  universalIdentifier: LEADS_BY_STATUS_VIEW_ID,
  name: 'By Status',
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: ViewType.KANBAN,
  icon: 'IconLayoutKanban',
  position: 1,
  mainGroupByFieldMetadataUniversalIdentifier:
    LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: '30a24683-f66f-46da-a777-0d9d9af9bf92',
      fieldMetadataUniversalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '83f3d7d7-0679-4c70-8f1e-b543b1be09c4',
      fieldMetadataUniversalIdentifier:
        LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '2f10f946-0823-40e7-be7c-9460cf934380',
      fieldMetadataUniversalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'ab9cc303-a9d3-498a-9957-f8fdf92e2e58',
      fieldMetadataUniversalIdentifier: OWNER_ON_LEAD_ID,
      position: 3,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '5e9c9ca6-571a-4aa6-8abe-99b6a56d413c',
      fieldMetadataUniversalIdentifier:
        LEAD_STALE_SINCE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 140,
    },
  ],
  groups: LEAD_STATUS_OPTIONS.map((option, index) => ({
    universalIdentifier: GROUP_IDS[index],
    fieldValue: option.value,
    position: index,
    isVisible: true,
  })),
});
