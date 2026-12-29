import { defineField, FieldType } from 'twenty-sdk/define';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';

export const SORT_ORDER_ON_LINE_ITEM_FIELD_ID =
  '3e2e9a23-63db-45cc-bef9-72df33882505';

export default defineField({
  universalIdentifier: SORT_ORDER_ON_LINE_ITEM_FIELD_ID,
  objectUniversalIdentifier: LINE_ITEM_UNIVERSAL_IDENTIFIER,
  type: FieldType.NUMBER,
  name: 'sortOrder',
  label: 'Order',
  description:
    'Order on quotes, lowest first. Empty ones follow in the order they were added',
  icon: 'IconSortAscending',
  isNullable: true,
});
