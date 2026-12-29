import { defineField, FieldType } from 'twenty-sdk/define';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';

export const GROUP_LABEL_ON_LINE_ITEM_FIELD_ID =
  '46716138-4993-4e02-8caf-7c86d1e696cb';

export default defineField({
  universalIdentifier: GROUP_LABEL_ON_LINE_ITEM_FIELD_ID,
  objectUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  type: FieldType.TEXT,
  name: 'groupLabel',
  label: 'Group',
  description:
    'Heading printed on quotes above line items that follow each other with the same group',
  icon: 'IconFolder',
  isNullable: true,
});
