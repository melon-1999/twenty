import { defineObject, FieldType } from 'twenty-sdk/define';

export const EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER =
  '874a770b-9ebd-4e7d-b87d-22b527545ffd';

export const EMAIL_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '3147666d-87c8-481c-9b6c-b068a8aee4be';
export const EMAIL_TEMPLATE_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER =
  '324c7baf-6543-466f-a9b0-763cf1a53856';
export const EMAIL_TEMPLATE_BODY_FIELD_UNIVERSAL_IDENTIFIER =
  'b05c2adc-5e01-46c1-9ba5-93237dd061f0';

// The email composer in twenty-front looks this object up by the name
// `emailTemplate` and reads `name`, `subject` and `body`. Renaming any of
// them hides the template picker.
export default defineObject({
  universalIdentifier: EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'emailTemplate',
  namePlural: 'emailTemplates',
  labelSingular: 'Email template',
  labelPlural: 'Email templates',
  description: 'Reusable subject and text for single emails',
  icon: 'IconMailBolt',
  labelIdentifierFieldMetadataUniversalIdentifier:
    EMAIL_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: EMAIL_TEMPLATE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: EMAIL_TEMPLATE_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'subject',
      label: 'Subject',
      icon: 'IconHeading',
      isNullable: true,
    },
    {
      universalIdentifier: EMAIL_TEMPLATE_BODY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'body',
      label: 'Text',
      description:
        'Placeholders: {{firstName}}, {{lastName}}, {{companyName}}, {{opportunityName}}',
      icon: 'IconAlignLeft',
      isNullable: true,
      universalSettings: { displayedMaxRows: 12 },
    },
  ],
});
