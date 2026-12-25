import { defineView, ViewType } from 'twenty-sdk/define';
import {
  SEQUENCE_SEND_CLICK_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_CLICKED_AT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_OPEN_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_OPENED_AT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_STEP_ORDER_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_TRACKING_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
} from '../objects/sequence-send.object';

export default defineView({
  universalIdentifier: 'af5f5623-c2bf-41cf-a5a4-4011f78b8fc3',
  name: 'All sequence emails',
  objectUniversalIdentifier: SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconSend',
  position: 0,
  fields: [
    {
      universalIdentifier: 'e1ad9484-fc15-43e9-a12b-ef455b7febbe',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 240,
    },
    {
      universalIdentifier: '30131691-061e-41bd-81ea-1e9f135b0e1a',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_RECIPIENT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '31dabfe4-1a8b-42ef-b963-ad89406abe74',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_STEP_ORDER_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 70,
    },
    {
      universalIdentifier: '20f3c50e-755d-4063-ac8d-9be34a918f6a',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_TRACKING_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '14babcb6-77f4-48ba-b343-d3b79008e334',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_OPENED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '34689cf3-5c52-4b05-a9c0-9ea26e47368f',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_OPEN_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 80,
    },
    {
      universalIdentifier: '805f42b3-90d1-43f4-85df-632d2515af1b',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_CLICKED_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '61e75eeb-deb3-461d-a401-961dda5a0fd3',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_CLICK_COUNT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 7,
      isVisible: true,
      size: 80,
    },
    {
      universalIdentifier: '0598cf62-bc89-4f8c-bd42-7f42fb80a46b',
      fieldMetadataUniversalIdentifier:
        SEQUENCE_SEND_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 8,
      isVisible: true,
      size: 140,
    },
  ],
});
