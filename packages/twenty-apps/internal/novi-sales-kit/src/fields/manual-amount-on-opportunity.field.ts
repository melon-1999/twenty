import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_IS_AMOUNT_MANUAL_FIELD_ID =
  'b27cfa8d-2d44-4599-a081-80df12a1553e';

export default defineField({
  universalIdentifier: OPPORTUNITY_IS_AMOUNT_MANUAL_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.BOOLEAN,
  name: 'isAmountManual',
  label: 'Betrag manuell',
  description:
    'Ist der Haken gesetzt, wird der Betrag nicht aus den Positionen übernommen',
  icon: 'IconPencil',
  defaultValue: false,
});
