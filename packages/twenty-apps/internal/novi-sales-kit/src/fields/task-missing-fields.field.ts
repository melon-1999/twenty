import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const TASK_MISSING_FIELDS_FIELD_ID =
  '6b792f45-ff83-477d-94b4-060fbade8f7e';

export default defineField({
  universalIdentifier: TASK_MISSING_FIELDS_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task.universalIdentifier,
  type: FieldType.TEXT,
  name: 'missingFields',
  label: 'Missing to complete',
  description:
    'Set automatically when the activity was marked as done while fields required by an activity rule were empty',
  icon: 'IconAlertTriangle',
  isNullable: true,
});
