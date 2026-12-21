import { defineView, ViewSortDirection, ViewType } from 'twenty-sdk/define';
import { OWNER_ON_LEAD_ID } from '../fields/owner-on-lead.field';
import {
  LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_SCORE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_SCORE_RATING_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead.object';

const COLUMNS = [
  ['c9cf7c13-f1b2-4899-b7b0-19f9b417128b', LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER, 220],
  ['2ecf84d0-2369-47b8-b3cf-6f7accf168be', LEAD_SCORE_FIELD_UNIVERSAL_IDENTIFIER, 100],
  ['0975c3df-f49f-4809-9cb2-8dcf0f9eca61', LEAD_SCORE_RATING_FIELD_UNIVERSAL_IDENTIFIER, 120],
  ['84ef2f13-9297-44c6-ab2e-0dc204a979d2', LEAD_COMPANY_NAME_FIELD_UNIVERSAL_IDENTIFIER, 180],
  ['526a551e-bad6-4c6e-8ab8-7237de8c42ff', LEAD_SOURCE_FIELD_UNIVERSAL_IDENTIFIER, 140],
  ['a992cc71-0ae3-43d9-a13c-0a97944afb7e', LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER, 140],
  ['cea7e589-6b25-4bbc-930e-9bb0e123c8de', OWNER_ON_LEAD_ID, 160],
] as const;

export default defineView({
  universalIdentifier: 'fb903cb3-51ef-43e9-9c38-6a89e808ab9c',
  name: 'By score',
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconFlame',
  position: 2,
  fields: COLUMNS.map(([universalIdentifier, fieldMetadataUniversalIdentifier, size], position) => ({
    universalIdentifier,
    fieldMetadataUniversalIdentifier,
    position,
    isVisible: true,
    size,
  })),
  sorts: [
    {
      universalIdentifier: 'c27d3e97-31de-4eac-b884-1d1e064ef1ca',
      fieldMetadataUniversalIdentifier: LEAD_SCORE_FIELD_UNIVERSAL_IDENTIFIER,
      direction: ViewSortDirection.DESC,
    },
  ],
});
