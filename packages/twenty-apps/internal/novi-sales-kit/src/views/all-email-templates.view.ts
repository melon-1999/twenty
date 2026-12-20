import { defineView, ViewType } from 'twenty-sdk/define';
import {
  EMAIL_TEMPLATE_BODY_FIELD_UNIVERSAL_IDENTIFIER,
  EMAIL_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  EMAIL_TEMPLATE_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
  EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER,
} from '../objects/email-template.object';

export default defineView({
  universalIdentifier: '6208d121-f90d-4b3f-9e0d-f978487dcc1c',
  name: 'All Email templates',
  objectUniversalIdentifier: EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: 'f28706f8-be60-4766-888c-e4a294170518',
      fieldMetadataUniversalIdentifier: EMAIL_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: 'ae534688-70d2-409e-8d8a-d80be33cacb9',
      fieldMetadataUniversalIdentifier: EMAIL_TEMPLATE_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: 'e0724946-c82a-436e-ba1d-c00a80e12ac9',
      fieldMetadataUniversalIdentifier: EMAIL_TEMPLATE_BODY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 420,
    },
  ],
});
