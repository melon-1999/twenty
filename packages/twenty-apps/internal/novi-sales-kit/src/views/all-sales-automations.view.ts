import { defineView, ViewType } from 'twenty-sdk/define';
import {
  SALES_AUTOMATION_ACTIVITY_TYPE_FIELD_ID,
  SALES_AUTOMATION_DESCRIPTION_FIELD_ID,
  SALES_AUTOMATION_DUE_IN_DAYS_FIELD_ID,
  SALES_AUTOMATION_IS_ACTIVE_FIELD_ID,
  SALES_AUTOMATION_NAME_FIELD_ID,
  SALES_AUTOMATION_PIPELINE_FIELD_ID,
  SALES_AUTOMATION_STAGE_FIELD_ID,
  SALES_AUTOMATION_TASK_TITLE_FIELD_ID,
  SALES_AUTOMATION_TRIGGER_FIELD_ID,
  SALES_AUTOMATION_UNIVERSAL_IDENTIFIER,
} from '../objects/sales-automation.object';

const COLUMNS = [
  ['b3cab549-4255-4c43-8d54-ffc27f56a6a1', SALES_AUTOMATION_NAME_FIELD_ID, 260],
  ['38de6883-7d6f-4d25-a212-49deb5cf1be4', SALES_AUTOMATION_IS_ACTIVE_FIELD_ID, 90],
  ['e632305a-4803-4a8d-953e-6d21bb89f3f9', SALES_AUTOMATION_TRIGGER_FIELD_ID, 160],
  ['e3dba7a2-0f66-455b-b5b6-c6679bd9abd3', SALES_AUTOMATION_STAGE_FIELD_ID, 130],
  ['586313a2-1529-41e2-b048-38975df268b1', SALES_AUTOMATION_PIPELINE_FIELD_ID, 130],
  ['e66f0a46-1e17-4d77-8d64-c4e5d4b2f112', SALES_AUTOMATION_TASK_TITLE_FIELD_ID, 220],
  ['9d173a0c-2c66-4bf3-b26d-d425f041823a', SALES_AUTOMATION_ACTIVITY_TYPE_FIELD_ID, 130],
  ['76973473-8224-4f79-88eb-96ab28675eb4', SALES_AUTOMATION_DUE_IN_DAYS_FIELD_ID, 110],
  ['bcb7e533-7ebe-4db3-8cab-a8b3f06c2ab8', SALES_AUTOMATION_DESCRIPTION_FIELD_ID, 320],
] as const;

export default defineView({
  universalIdentifier: 'bc8cc860-a2b3-4cd2-9283-e7416fec220e',
  name: 'All Automation templates',
  objectUniversalIdentifier: SALES_AUTOMATION_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: COLUMNS.map(([universalIdentifier, fieldMetadataUniversalIdentifier, size], position) => ({
    universalIdentifier,
    fieldMetadataUniversalIdentifier,
    position,
    isVisible: true,
    size,
  })),
});
