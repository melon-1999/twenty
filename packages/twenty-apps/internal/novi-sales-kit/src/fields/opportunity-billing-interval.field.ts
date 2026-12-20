import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_BILLING_INTERVAL_FIELD_ID = '8331b73a-2a35-4c8e-b10e-6b67b89b245f';

export const BILLING_INTERVAL_OPTIONS = [
  {
    id: 'bbb4c139-d44d-4e33-891f-01411babeb57',
    value: 'MONTHLY',
    label: 'Monatlich',
    position: 0,
    color: 'blue',
  },
  {
    id: '2b56b063-b53d-4f18-a8f5-b42119855c79',
    value: 'QUARTERLY',
    label: 'Vierteljährlich',
    position: 1,
    color: 'turquoise',
  },
  {
    id: '43ff1c77-6342-4a64-99dc-efdd7dc47446',
    value: 'YEARLY',
    label: 'Jährlich',
    position: 2,
    color: 'green',
  },
] as const;

export default defineField({
  universalIdentifier: OPPORTUNITY_BILLING_INTERVAL_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'billingInterval',
  label: 'Billing interval',
  description: 'How often the recurring amount is billed',
  icon: 'IconCalendarRepeat',
  isNullable: true,
  options: [...BILLING_INTERVAL_OPTIONS],
});
