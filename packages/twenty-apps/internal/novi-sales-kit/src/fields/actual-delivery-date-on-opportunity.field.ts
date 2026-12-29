import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_ACTUAL_DELIVERY_DATE_FIELD_ID =
  '5be9b5ba-b0a9-4d0e-a4ae-22e89173e87d';

export default defineField({
  universalIdentifier: OPPORTUNITY_ACTUAL_DELIVERY_DATE_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE,
  name: 'actualDeliveryDate',
  label: 'Actual delivery date',
  description: 'Set when the delivery is confirmed',
  icon: 'IconTruckDelivery',
  isNullable: true,
});
