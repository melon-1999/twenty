import { defineObject, FieldType } from 'twenty-sdk/define';
import {
  ACTIVITY_TYPE_OPTIONS,
  DEFAULT_ACTIVITY_TYPE,
} from '../fields/task-activity-type.field';

export const ACTIVITY_RULE_UNIVERSAL_IDENTIFIER =
  '5aa00b87-5204-441d-9a7b-2b0d40f6fc09';

export const ACTIVITY_RULE_ACTIVITY_TYPE_FIELD_ID =
  '6973db4c-355a-45ce-ab8f-35b3cecb82e9';
export const ACTIVITY_RULE_REQUIRED_FIELDS_FIELD_ID =
  'd77491d0-0d8d-4bf0-a94d-c76ecbc4bccc';
export const ACTIVITY_RULE_IS_ACTIVE_FIELD_ID =
  '07d0032f-ea0a-4f28-8823-3394caa76742';

const ACTIVITY_TYPE_OPTION_IDS = [
  'a37007f5-d555-432d-89a6-2c238c94c639',
  '98084566-1771-433a-acfe-0febc198c261',
  'ecdbfe42-3111-4776-aef4-b52aa84caa27',
  '7c5eb2a2-9c86-47c8-a5b0-682ef2370240',
  '098dbaf0-31c1-424f-8479-593e3ac313d2',
  '77443479-5fdd-44a8-94e5-39c4bf7a8fd1',
];

export default defineObject({
  universalIdentifier: ACTIVITY_RULE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'activityRule',
  namePlural: 'activityRules',
  labelSingular: 'Activity rule',
  labelPlural: 'Activity rules',
  description:
    'Task fields that must be filled before an activity of a type may be marked as done',
  icon: 'IconChecklist',
  labelIdentifierFieldMetadataUniversalIdentifier:
    ACTIVITY_RULE_REQUIRED_FIELDS_FIELD_ID,
  fields: [
    {
      universalIdentifier: ACTIVITY_RULE_ACTIVITY_TYPE_FIELD_ID,
      type: FieldType.SELECT,
      name: 'activityType',
      label: 'Activity type',
      icon: 'IconCategory',
      defaultValue: `'${DEFAULT_ACTIVITY_TYPE}'`,
      options: ACTIVITY_TYPE_OPTIONS.map((option, index) => ({
        ...option,
        id: ACTIVITY_TYPE_OPTION_IDS[index],
      })),
    },
    {
      universalIdentifier: ACTIVITY_RULE_REQUIRED_FIELDS_FIELD_ID,
      type: FieldType.TEXT,
      name: 'requiredFields',
      label: 'Fields',
      icon: 'IconForms',
      description:
        'Task fields separated by commas, for example Ergebnis, Beschreibung, Fälligkeit',
    },
    {
      universalIdentifier: ACTIVITY_RULE_IS_ACTIVE_FIELD_ID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCheck',
      defaultValue: true,
    },
  ],
});
