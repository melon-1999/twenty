import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_CUSTOMER_STAGE_FIELD_ID = '2b3e8a98-207e-48d6-9198-9c408bbf7dae';

export const CUSTOMER_STAGE_OPTIONS = [
  {
    id: '543987d3-97c5-49d3-aafc-46cc56c55afa',
    value: 'ONBOARDING',
    label: 'Einführung',
    position: 0,
    color: 'blue',
  },
  {
    id: '2a115f51-88f5-435c-abbf-182b835240f5',
    value: 'ACTIVE',
    label: 'Aktiv',
    position: 1,
    color: 'green',
  },
  {
    id: 'b63a9e48-b2ec-473c-b974-1b30c4563510',
    value: 'RENEWAL_DUE',
    label: 'Verlängerung fällig',
    position: 2,
    color: 'orange',
  },
  {
    id: '3a41a14e-d931-4d87-a9b6-1c1e60ab14f8',
    value: 'EXPANSION',
    label: 'Ausbau',
    position: 3,
    color: 'purple',
  },
  {
    id: '66511d19-dbc8-40c5-aacb-1daf973124b9',
    value: 'CHURNED',
    label: 'Gekündigt',
    position: 4,
    color: 'gray',
  },
] as const;

export default defineField({
  universalIdentifier: OPPORTUNITY_CUSTOMER_STAGE_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'customerStage',
  label: 'Customer stage',
  description: 'Where a won customer stands after the sale',
  icon: 'IconRoute',
  isNullable: true,
  options: [...CUSTOMER_STAGE_OPTIONS],
});
