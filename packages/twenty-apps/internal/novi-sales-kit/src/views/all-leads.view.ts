import { defineView, ViewType } from 'twenty-sdk/define';
import {
  LEAD_DISQUALIFICATION_REASON_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_LAST_ACTIVITY_AT_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STALE_SINCE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead.object';
import { OWNER_ON_LEAD_ID } from '../fields/owner-on-lead.field';
import { WEB_FORM_ON_LEAD_ID } from '../fields/web-form-on-lead.field';

export const ALL_LEADS_VIEW_ID = 'cde3ecdf-9ddb-4bee-a91b-93b7f6cb13a3';

export default defineView({
  universalIdentifier: ALL_LEADS_VIEW_ID,
  name: 'All Leads',
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: 'ec0f4508-6706-41a4-b9f8-853de7253bc6',
      fieldMetadataUniversalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '72a986b5-69e4-4eaf-a55e-e3a1c72a284f',
      fieldMetadataUniversalIdentifier:
        LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'aac15a9d-c9e0-435d-8ce7-1f6d0a32d370',
      fieldMetadataUniversalIdentifier: LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '656d72d5-24f2-454e-ab5c-f11ea52c11e8',
      fieldMetadataUniversalIdentifier: LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: 'c54ba485-1008-4cd7-9f4e-a55df69219c3',
      fieldMetadataUniversalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '587017b5-3058-4cd9-839b-2f76b3e27bb9',
      fieldMetadataUniversalIdentifier: LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'aa0e3287-70c7-4c9b-99d4-d9f9930c082b',
      fieldMetadataUniversalIdentifier: OWNER_ON_LEAD_ID,
      position: 6,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'bd296dfb-4b13-4070-bdbc-85bd6b475871',
      fieldMetadataUniversalIdentifier: WEB_FORM_ON_LEAD_ID,
      position: 7,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'e09b2316-340f-48e5-a286-5bce8bad6f0a',
      fieldMetadataUniversalIdentifier: LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: '20e1aef8-328b-4e3b-b0a6-287e329dd9d3',
      fieldMetadataUniversalIdentifier:
        LEAD_STALE_SINCE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 9,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '84313efb-a7ca-430e-8e84-0b26e375407e',
      fieldMetadataUniversalIdentifier:
        LEAD_LAST_ACTIVITY_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 10,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '2897a7ea-b199-4852-9486-ee540266476f',
      fieldMetadataUniversalIdentifier:
        LEAD_DISQUALIFICATION_REASON_FIELD_UNIVERSAL_IDENTIFIER,
      position: 11,
      isVisible: true,
      size: 180,
    },
  ],
});
