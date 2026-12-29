import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_MANUFACTURER_ORDER_DATE_FIELD_ID =
  'b8a90d36-c24f-450d-804e-fb3023528e42';

export default defineField({
  universalIdentifier: OPPORTUNITY_MANUFACTURER_ORDER_DATE_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.DATE,
  name: 'manufacturerOrderDate',
  label: 'Ordered from manufacturer on',
  description: 'Day the goods were ordered from the manufacturer',
  icon: 'IconCalendarEvent',
  isNullable: true,
});
