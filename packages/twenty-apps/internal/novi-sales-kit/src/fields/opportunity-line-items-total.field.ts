import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_LINE_ITEMS_TOTAL_FIELD_ID = '474866b2-836c-40b7-9e1a-71f90eb159f5';

export default defineField({
  universalIdentifier: OPPORTUNITY_LINE_ITEMS_TOTAL_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'lineItemsTotal',
  label: 'Line items total',
  description: 'Sum of all line item totals, set automatically',
  icon: 'IconSum',
  isNullable: true,
});
