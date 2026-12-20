import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

export const OPPORTUNITY_CONTRACT_TERM_MONTHS_FIELD_ID = '0fd36c38-5b79-49c3-ad2e-9c007c3acd2b';

export default defineField({
  universalIdentifier: OPPORTUNITY_CONTRACT_TERM_MONTHS_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.NUMBER,
  name: 'contractTermMonths',
  label: 'Contract term (months)',
  description: 'Length of the contract in months',
  icon: 'IconCalendarTime',
  isNullable: true,
});
