import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_PROMISED_DELIVERY_DATE_FIELD_ID =
  '5e60c3af-7e53-41fe-96d8-f5aaadc1a90d';

export default defineField({
  universalIdentifier: OPPORTUNITY_PROMISED_DELIVERY_DATE_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE,
  name: 'promisedDeliveryDate',
  label: 'Promised delivery date',
  description: 'Delivery date the customer was told',
  icon: 'IconCalendarDue',
  isNullable: true,
});
