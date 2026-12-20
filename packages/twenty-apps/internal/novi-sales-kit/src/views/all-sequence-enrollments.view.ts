import { defineView, ViewType } from 'twenty-sdk/define';
import {
  PERSON_ON_SEQUENCE_ENROLLMENT_ID,
} from '../fields/person-on-sequence-enrollment.field';
import {
  SENDER_ON_SEQUENCE_ENROLLMENT_ID,
} from '../fields/sender-on-sequence-enrollment.field';
import {
  SEQUENCE_ON_SEQUENCE_ENROLLMENT_ID,
} from '../fields/sequence-on-sequence-enrollment.field';
import {
  SEQUENCE_ENROLLMENT_LAST_SENT_AT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_ENROLLMENT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_ENROLLMENT_NEXT_SEND_AT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_ENROLLMENT_SENT_STEPS_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_ENROLLMENT_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
} from '../objects/sequence-enrollment.object';

export default defineView({
  universalIdentifier: '60e7f6de-b174-4d44-b054-3cfc18fc84ad',
  name: 'All Sequence enrollments',
  objectUniversalIdentifier: SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: '298de8c1-de75-4f9b-889c-bf065e6a333d',
      fieldMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '78b18d28-b098-444c-94ec-3f35ced10aec',
      fieldMetadataUniversalIdentifier: PERSON_ON_SEQUENCE_ENROLLMENT_ID,
      position: 1,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '90a98623-bed1-41a0-96af-ce7a21fb414b',
      fieldMetadataUniversalIdentifier: SEQUENCE_ON_SEQUENCE_ENROLLMENT_ID,
      position: 2,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '94dbc70e-52b4-4205-bd38-1ab2b8db9d2d',
      fieldMetadataUniversalIdentifier: SENDER_ON_SEQUENCE_ENROLLMENT_ID,
      position: 3,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '05ea121d-8bae-442f-b4ff-dde6f381375d',
      fieldMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '435a5738-24c9-4016-8fc8-e8d7fd65bea4',
      fieldMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_SENT_STEPS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 110,
    },
    {
      universalIdentifier: '5efa0ecd-bae0-4ad7-8314-ee0d06553da9',
      fieldMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_NEXT_SEND_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 170,
    },
    {
      universalIdentifier: '731d2946-e2fa-499a-80a8-71e8de3355ed',
      fieldMetadataUniversalIdentifier: SEQUENCE_ENROLLMENT_LAST_SENT_AT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 7,
      isVisible: true,
      size: 170,
    },
  ],
});
