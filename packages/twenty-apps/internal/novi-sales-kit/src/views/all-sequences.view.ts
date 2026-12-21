import { defineView, ViewType } from 'twenty-sdk/define';
import {
  SEQUENCE_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_IS_TEMPLATE_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_UNIVERSAL_IDENTIFIER,
} from '../objects/sequence.object';

export default defineView({
  universalIdentifier: '7d929c9a-4a1a-48c4-928b-9279349db5ce',
  name: 'All Sequences',
  objectUniversalIdentifier: SEQUENCE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: 'bddc6062-571c-4f07-8574-e8a6809b524b',
      fieldMetadataUniversalIdentifier: SEQUENCE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 240,
    },
    {
      universalIdentifier: 'be1f833c-bdd9-4fc3-9193-df9e2465cabc',
      fieldMetadataUniversalIdentifier: SEQUENCE_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 100,
    },
    {
      universalIdentifier: 'becbca47-57ed-4954-81cd-f4a71011a17a',
      fieldMetadataUniversalIdentifier: SEQUENCE_IS_TEMPLATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 100,
    },
    {
      universalIdentifier: 'ab632ba1-f991-47e6-8321-be463f4bb588',
      fieldMetadataUniversalIdentifier: SEQUENCE_DESCRIPTION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 320,
    },
  ],
});
