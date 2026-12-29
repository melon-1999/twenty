import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_ORDER_CONFIRMATION_NUMBER_FIELD_ID =
  '738958b5-a313-4f32-a355-004df8713310';

export default defineField({
  universalIdentifier: OPPORTUNITY_ORDER_CONFIRMATION_NUMBER_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'orderConfirmationNumber',
  label: 'Order confirmation number',
  description: 'Number on the order confirmation of the manufacturer',
  icon: 'IconFileCheck',
  isNullable: true,
});
