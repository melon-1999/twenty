import { defineView, ViewType } from 'twenty-sdk/define';
import {
  FORMULA_FIELD_FORMULA_FIELD_ID,
  FORMULA_FIELD_IS_ACTIVE_FIELD_ID,
  FORMULA_FIELD_LAST_ERROR_FIELD_ID,
  FORMULA_FIELD_NAME_FIELD_ID,
  FORMULA_FIELD_TARGET_FIELD_ID,
  FORMULA_FIELD_UNIVERSAL_IDENTIFIER,
} from '../objects/formula-field.object';

const COLUMNS = [
  ['f2ba05be-40a3-49b3-96ff-f819a1e0baf7', FORMULA_FIELD_NAME_FIELD_ID, 200],
  ['ed45133b-e76d-4937-b3b0-f9e81bbe9aa0', FORMULA_FIELD_TARGET_FIELD_ID, 160],
  ['bb9a2e57-30b0-493b-aec9-37a7ace68633', FORMULA_FIELD_FORMULA_FIELD_ID, 340],
  ['23e81aed-d1c7-47fc-8a5b-a1941a92d80e', FORMULA_FIELD_IS_ACTIVE_FIELD_ID, 90],
  ['7485477e-ceb6-4c5c-87a3-c72177d9232e', FORMULA_FIELD_LAST_ERROR_FIELD_ID, 260],
] as const;

export default defineView({
  universalIdentifier: '62f310d5-564b-4c92-8e43-30fbe6c6a1db',
  name: 'All Formula fields',
  objectUniversalIdentifier: FORMULA_FIELD_UNIVERSAL_IDENTIFIER,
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
