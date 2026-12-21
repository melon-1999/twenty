import { defineObject, FieldType } from 'twenty-sdk/define';

export const FORMULA_FIELD_UNIVERSAL_IDENTIFIER = 'd947962b-8ea4-4afd-8f4a-469d44027227';

export const FORMULA_FIELD_NAME_FIELD_ID = '9d30781c-a568-424d-90b3-2d1a759f6ed5';
export const FORMULA_FIELD_TARGET_FIELD_ID = 'db28e3b3-b751-4018-be35-9d619a312a4c';
export const FORMULA_FIELD_FORMULA_FIELD_ID = '135bede7-a7d8-4991-9601-f4bfb9bd53be';
export const FORMULA_FIELD_IS_ACTIVE_FIELD_ID = '9306b857-6a4e-481d-bd8f-6293869f6fb1';
export const FORMULA_FIELD_LAST_ERROR_FIELD_ID = '7151876b-54f3-43e7-8d29-a9c9c0a874af';

export default defineObject({
  universalIdentifier: FORMULA_FIELD_UNIVERSAL_IDENTIFIER,
  nameSingular: 'formulaField',
  namePlural: 'formulaFields',
  labelSingular: 'Formula field',
  labelPlural: 'Formula fields',
  description: 'Fills a number or amount field of a deal from a formula over other deal fields',
  icon: 'IconMathFunction',
  labelIdentifierFieldMetadataUniversalIdentifier: FORMULA_FIELD_NAME_FIELD_ID,
  fields: [
    {
      universalIdentifier: FORMULA_FIELD_NAME_FIELD_ID,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: FORMULA_FIELD_TARGET_FIELD_ID,
      type: FieldType.TEXT,
      name: 'targetField',
      label: 'Target field',
      description: 'Number or amount field of the deal that gets the result, for example Marge',
      icon: 'IconForms',
    },
    {
      universalIdentifier: FORMULA_FIELD_FORMULA_FIELD_ID,
      type: FieldType.TEXT,
      name: 'formula',
      label: 'Formula',
      description:
        'Fields, numbers, + - * / and brackets, for example Betrag * Wahrscheinlichkeit / 100 or [Wiederkehrender Betrag] * 12. Dates count in days',
      icon: 'IconMathFunction',
    },
    {
      universalIdentifier: FORMULA_FIELD_IS_ACTIVE_FIELD_ID,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCheck',
      defaultValue: true,
    },
    {
      universalIdentifier: FORMULA_FIELD_LAST_ERROR_FIELD_ID,
      type: FieldType.TEXT,
      name: 'lastError',
      label: 'Error',
      description: 'Why the formula could not be used; empty when it works',
      icon: 'IconAlertTriangle',
      isNullable: true,
    },
  ],
});
