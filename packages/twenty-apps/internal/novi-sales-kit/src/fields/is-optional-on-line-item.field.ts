import { defineField, FieldType } from 'twenty-sdk/define';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';

export const IS_OPTIONAL_ON_LINE_ITEM_FIELD_ID =
  '072a0721-c558-4112-af26-fb0a9d506f4b';

export default defineField({
  universalIdentifier: IS_OPTIONAL_ON_LINE_ITEM_FIELD_ID,
  objectUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  type: FieldType.BOOLEAN,
  name: 'isOptional',
  label: 'Optional',
  description: 'Printed on quotes with its price but left out of the totals',
  icon: 'IconSquarePlus',
  defaultValue: false,
});
