import { splitRequirementList } from './stage-requirements';

export type LineItemField = {
  name: string;
  label: string;
  type: string;
  options?: unknown;
};

const PRINTABLE_TYPES = new Set(['TEXT', 'NUMBER', 'SELECT', 'BOOLEAN']);

export const resolveLineItemFields = (
  lineItemFields: string,
  fields: LineItemField[],
): { resolved: LineItemField[]; unknown: string[] } => {
  const resolved: LineItemField[] = [];
  const unknown: string[] = [];

  for (const entry of splitRequirementList(lineItemFields)) {
    const key = entry.toLowerCase();
    const field = fields.find(
      (candidate) =>
        candidate.name.toLowerCase() === key ||
        candidate.label.toLowerCase() === key,
    );

    if (field && PRINTABLE_TYPES.has(field.type)) {
      resolved.push(field);
    } else {
      unknown.push(entry);
    }
  }

  return { resolved, unknown };
};

const formatValue = (field: LineItemField, value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  if (typeof value === 'boolean') {
    return value ? 'ja' : 'nein';
  }

  if (typeof value === 'number') {
    return value.toLocaleString('de-DE');
  }

  const option = Array.isArray(field.options)
    ? (field.options as { value: string; label: string }[]).find(
        (candidate) => candidate.value === value,
      )
    : undefined;

  return option?.label ?? String(value);
};

export const buildLineDetails = (
  fields: LineItemField[],
  record: Record<string, unknown>,
): string =>
  fields
    .flatMap((field) => {
      const value = formatValue(field, record[field.name]);

      return value === '' ? [] : [`${field.label}: ${value}`];
    })
    .join(' · ');
