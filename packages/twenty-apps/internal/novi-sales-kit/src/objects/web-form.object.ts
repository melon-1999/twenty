import { defineObject, FieldType } from 'twenty-sdk/define';

export const WEB_FORM_UNIVERSAL_IDENTIFIER =
  'f9e56eb7-348a-44fc-8ea6-4d119ce4a6ce';

export const WEB_FORM_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '2e8acabf-4e48-4162-8d18-43fbdbd91f71';
export const WEB_FORM_SLUG_FIELD_UNIVERSAL_IDENTIFIER =
  'bd005755-c3d3-43bb-b7da-d33629a704cc';
export const WEB_FORM_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER =
  'd20985a6-c76b-48b6-8d8c-3ffdf74d6500';
export const WEB_FORM_INTRO_FIELD_UNIVERSAL_IDENTIFIER =
  'b377b0bd-a494-4c25-be8d-da18d1a8a017';
export const WEB_FORM_ASK_COMPANY_FIELD_UNIVERSAL_IDENTIFIER =
  'ca4205e3-3d9d-4539-9733-49774c1eca17';
export const WEB_FORM_ASK_PHONE_FIELD_UNIVERSAL_IDENTIFIER =
  '32614e86-c6f8-43fe-a030-f6329f870376';
export const WEB_FORM_ASK_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER =
  'f8f53fb4-1fde-4567-b510-5697d248aace';
export const WEB_FORM_CONSENT_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  '575c4cc9-2107-4aae-b28d-671c9a946112';
export const WEB_FORM_PRIVACY_POLICY_URL_FIELD_UNIVERSAL_IDENTIFIER =
  '5262ab5b-edbb-45a7-8657-1a3bf3c035e6';
export const WEB_FORM_SUCCESS_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  '80140f49-27e7-4b78-8549-16c197420a1b';
export const WEB_FORM_REDIRECT_URL_FIELD_UNIVERSAL_IDENTIFIER =
  'f6594b33-a604-42f5-8146-ff3cbee3c4c4';

export default defineObject({
  universalIdentifier: WEB_FORM_UNIVERSAL_IDENTIFIER,
  nameSingular: 'webForm',
  namePlural: 'webForms',
  labelSingular: 'Web form',
  labelPlural: 'Web forms',
  description: 'A public contact form that creates a lead for the owner',
  icon: 'IconForms',
  labelIdentifierFieldMetadataUniversalIdentifier:
    WEB_FORM_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: WEB_FORM_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: WEB_FORM_SLUG_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'slug',
      label: 'Link name',
      icon: 'IconLink',
      description: 'Last part of the public link, for example contact',
      isNullable: true,
    },
    {
      universalIdentifier: WEB_FORM_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCheck',
      description: 'An inactive form is not shown and takes no entries',
      defaultValue: true,
    },
    {
      universalIdentifier: WEB_FORM_INTRO_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'intro',
      label: 'Intro text',
      icon: 'IconFileText',
      isNullable: true,
    },
    {
      universalIdentifier: WEB_FORM_ASK_COMPANY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'askCompany',
      label: 'Ask for company',
      icon: 'IconBuildingSkyscraper',
      defaultValue: true,
    },
    {
      universalIdentifier: WEB_FORM_ASK_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'askPhone',
      label: 'Ask for phone',
      icon: 'IconPhone',
      defaultValue: true,
    },
    {
      universalIdentifier: WEB_FORM_ASK_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'askMessage',
      label: 'Ask for message',
      icon: 'IconMessage',
      defaultValue: true,
    },
    {
      universalIdentifier: WEB_FORM_CONSENT_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'consentText',
      label: 'Consent text',
      icon: 'IconShieldCheck',
      description:
        'Text of a checkbox the visitor must tick before sending; leave empty for no checkbox',
      isNullable: true,
    },
    {
      universalIdentifier: WEB_FORM_PRIVACY_POLICY_URL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'privacyPolicyUrl',
      label: 'Privacy policy link',
      icon: 'IconLock',
      description: 'Address of the privacy policy, shown below the form',
      isNullable: true,
    },
    {
      universalIdentifier: WEB_FORM_SUCCESS_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'successText',
      label: 'Thank-you text',
      icon: 'IconMoodSmile',
      description: 'Shown after sending; leave empty for the standard text',
      isNullable: true,
    },
    {
      universalIdentifier: WEB_FORM_REDIRECT_URL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'redirectUrl',
      label: 'Thank-you page link',
      icon: 'IconExternalLink',
      description:
        'Address the visitor is sent to after sending, for example a thank-you page on your website; replaces the thank-you text',
      isNullable: true,
    },
  ],
});
