import { defineView, ViewSortDirection, ViewType } from 'twenty-sdk/define';
import { DEVICE_ON_DEVICE_INSPECTION_ID } from '../fields/device-on-device-inspection.field';
import {
  DEVICE_INSPECTION_DATE_FIELD_ID,
  DEVICE_INSPECTION_INSPECTOR_NAME_FIELD_ID,
  DEVICE_INSPECTION_NAME_FIELD_ID,
  DEVICE_INSPECTION_NOTES_FIELD_ID,
  DEVICE_INSPECTION_PROTOCOL_FILE_FIELD_ID,
  DEVICE_INSPECTION_RESULT_FIELD_ID,
  DEVICE_INSPECTION_TYPE_FIELD_ID,
  DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER,
} from '../objects/device-inspection.object';

const COLUMNS = [
  [
    '057ee19e-69d7-4df2-9491-917db97ba5a2',
    DEVICE_INSPECTION_NAME_FIELD_ID,
    200,
  ],
  ['abbd5826-f89d-4de2-ba97-681e9ea89643', DEVICE_ON_DEVICE_INSPECTION_ID, 220],
  [
    'cdbb0e40-d4dc-4a20-8a7c-3a316936215e',
    DEVICE_INSPECTION_DATE_FIELD_ID,
    140,
  ],
  [
    '160cd378-c9df-41d1-ab4e-c60f06a2dc4f',
    DEVICE_INSPECTION_TYPE_FIELD_ID,
    130,
  ],
  [
    'fe6dee2c-9f5e-451b-8374-54b45132f6e9',
    DEVICE_INSPECTION_RESULT_FIELD_ID,
    130,
  ],
  [
    '105d2658-352d-4a35-96ca-7a70d84bb5c2',
    DEVICE_INSPECTION_INSPECTOR_NAME_FIELD_ID,
    160,
  ],
  [
    '84e018cb-9535-412b-8b2c-f4a56f5d396f',
    DEVICE_INSPECTION_PROTOCOL_FILE_FIELD_ID,
    160,
  ],
  [
    '68ba8778-7e69-421a-ad81-43b4b522d7a4',
    DEVICE_INSPECTION_NOTES_FIELD_ID,
    240,
  ],
] as const;

export default defineView({
  universalIdentifier: 'a9459e12-4c96-4c5e-911b-8f3517502887',
  name: 'All Inspections',
  objectUniversalIdentifier: DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: COLUMNS.map(
    (
      [universalIdentifier, fieldMetadataUniversalIdentifier, size],
      position,
    ) => ({
      universalIdentifier,
      fieldMetadataUniversalIdentifier,
      position,
      isVisible: true,
      size,
    }),
  ),
  sorts: [
    {
      universalIdentifier: '53f61b29-b4fc-482e-b10e-fabae8dff56f',
      fieldMetadataUniversalIdentifier: DEVICE_INSPECTION_DATE_FIELD_ID,
      direction: ViewSortDirection.DESC,
    },
  ],
});
