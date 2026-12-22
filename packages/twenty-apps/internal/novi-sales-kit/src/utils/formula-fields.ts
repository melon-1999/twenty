import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import {
  collectFieldNames,
  evaluateFormula,
  type FormulaNode,
  parseFormula,
} from './formula';
import { createMetadataClient } from './metadata-client';
import { createRawGraphqlClient, serializeSelection } from './raw-graphql';
import {
  createApplicationRecordClient,
  createRecordClient,
  type RecordClient,
} from './record-client';
import {
  loadOpportunityFields,
  type RequirementField,
  resolveRequiredFields,
} from './stage-requirements';

type FormulaRuleNode = {
  id: string;
  targetField?: string | null;
  formula?: string | null;
  lastError?: string | null;
};

export type CompiledFormula = {
  ruleId: string;
  target: RequirementField;
  tree: FormulaNode;
  operands: Map<string, RequirementField>;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

type CurrencyValue = {
  amountMicros?: number | null;
  currencyCode?: string | null;
};

const TARGET_TYPES = new Set(['NUMBER', 'NUMERIC', 'CURRENCY']);
const OPERAND_TYPES = new Set([
  'NUMBER',
  'NUMERIC',
  'CURRENCY',
  'DATE',
  'DATE_TIME',
]);
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const FALLBACK_CURRENCY = 'EUR';

const resolveField = (
  name: string,
  fields: RequirementField[],
): RequirementField | undefined =>
  resolveRequiredFields(name.replace(/[,;]/g, ' '), fields).resolved[0]?.field;

export const compileFormula = (
  rule: { id: string; targetField: string; formula: string },
  fields: RequirementField[],
): CompiledFormula | { error: string } => {
  const target = resolveField(rule.targetField, fields);

  if (!target) {
    return { error: `Feld ${rule.targetField} nicht gefunden` };
  }

  if (!TARGET_TYPES.has(target.type)) {
    return { error: `${rule.targetField} ist kein Zahl- oder Betragsfeld` };
  }

  let tree: FormulaNode;

  try {
    tree = parseFormula(rule.formula);
  } catch (error) {
    return {
      error: `Formel ungültig: ${error instanceof Error ? error.message : ''}`,
    };
  }

  const operands = new Map<string, RequirementField>();

  for (const name of collectFieldNames(tree)) {
    const field = resolveField(name, fields);

    if (!field) {
      return { error: `Feld ${name} nicht gefunden` };
    }

    if (!OPERAND_TYPES.has(field.type)) {
      return { error: `${name} ist kein Zahl-, Betrags- oder Datumsfeld` };
    }

    if (field.name === target.name) {
      return { error: `${name} kann nicht aus sich selbst berechnet werden` };
    }

    operands.set(name, field);
  }

  return { ruleId: rule.id, target, tree, operands };
};

export const readNumber = (
  field: RequirementField,
  value: unknown,
): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (field.type === 'CURRENCY') {
    const micros = (value as CurrencyValue).amountMicros;

    return micros === null || micros === undefined ? null : micros / 1_000_000;
  }

  if (field.type === 'DATE' || field.type === 'DATE_TIME') {
    const time = new Date(String(value)).getTime();

    return Number.isNaN(time) ? null : time / DAY_IN_MS;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

const selectionFor = (field: RequirementField): unknown =>
  field.type === 'CURRENCY' ? { amountMicros: true, currencyCode: true } : true;

export const buildFormulaSelection = (
  formulas: CompiledFormula[],
): Record<string, unknown> =>
  Object.fromEntries(
    formulas.flatMap((formula) => [
      [formula.target.name, selectionFor(formula.target)],
      ...[...formula.operands.values()].map((field) => [
        field.name,
        selectionFor(field),
      ]),
    ]),
  );

const round = (value: number, digits: number): number => {
  const factor = 10 ** digits;

  return Math.round(value * factor) / factor;
};

// Returns the data to write, or undefined when the stored value is already right.
export const computeFormulaUpdate = (
  formulas: CompiledFormula[],
  record: Record<string, unknown>,
): Record<string, unknown> | undefined => {
  const data: Record<string, unknown> = {};

  for (const formula of formulas) {
    const result = evaluateFormula(formula.tree, (name) => {
      const field = formula.operands.get(name);

      return field ? readNumber(field, record[field.name]) : null;
    });
    const current = record[formula.target.name];

    if (formula.target.type === 'CURRENCY') {
      const currencyOperand = [...formula.operands.values()].find(
        (field) => field.type === 'CURRENCY',
      );
      const currencyCode =
        (currencyOperand
          ? (record[currencyOperand.name] as CurrencyValue | null)?.currencyCode
          : null) ??
        (current as CurrencyValue | null)?.currencyCode ??
        FALLBACK_CURRENCY;
      const amountMicros =
        result === null ? null : Math.round(result * 1_000_000);
      const stored = current as CurrencyValue | null;

      if (
        (stored?.amountMicros ?? null) !== amountMicros ||
        (amountMicros !== null && stored?.currencyCode !== currencyCode)
      ) {
        data[formula.target.name] = { amountMicros, currencyCode };
      }
    } else {
      const value = result === null ? null : round(result, 2);

      if ((current ?? null) !== value) {
        data[formula.target.name] = value;
      }
    }
  }

  return Object.keys(data).length > 0 ? data : undefined;
};

const loadFormulas = async (
  client: RecordClient,
): Promise<CompiledFormula[]> => {
  const result = await client.query({
    formulaFields: {
      __args: { filter: { isActive: { eq: true } }, first: 100 },
      edges: {
        node: { id: true, targetField: true, formula: true, lastError: true },
      },
    },
  });
  const rules = (
    (result.formulaFields as Connection<FormulaRuleNode>)?.edges ?? []
  ).map(({ node }) => node);

  if (rules.length === 0) {
    return [];
  }

  const { fields } = await loadOpportunityFields(createMetadataClient());
  const formulas: CompiledFormula[] = [];

  for (const rule of rules) {
    const compiled =
      rule.targetField?.trim() && rule.formula?.trim()
        ? compileFormula(
            {
              id: rule.id,
              targetField: rule.targetField,
              formula: rule.formula,
            },
            fields,
          )
        : { error: 'Zielfeld und Formel ausfüllen' };
    const lastError = 'error' in compiled ? compiled.error : null;

    if ((rule.lastError || null) !== lastError) {
      await createApplicationRecordClient().mutation({
        updateFormulaField: {
          __args: { id: rule.id, data: { lastError } },
          id: true,
        },
      });
    }

    if (!('error' in compiled)) {
      formulas.push(compiled);
    }
  }

  return formulas;
};

const PAGE_SIZE = 200;
const MAX_PAGES = 25;

type OpportunityPage = {
  opportunities?: {
    edges?: { node: Record<string, unknown> & { id: string } }[];
    pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
  } | null;
};

const applyToOpportunities = async (
  formulas: CompiledFormula[],
  filter: Record<string, unknown>,
): Promise<number> => {
  if (formulas.length === 0) {
    return 0;
  }

  const rawClient = createRawGraphqlClient();
  const fieldSelection = serializeSelection(buildFormulaSelection(formulas));
  let after: string | null = null;
  let updated = 0;

  for (let page = 0; page < MAX_PAGES; page++) {
    const result = (await rawClient.request(
      `query FormulaDeals($filter: OpportunityFilterInput, $after: String) { opportunities(filter: $filter, first: ${PAGE_SIZE}, after: $after) { edges { node { id ${fieldSelection} } } pageInfo { hasNextPage endCursor } } }`,
      { filter, after },
    )) as OpportunityPage;

    for (const { node } of result.opportunities?.edges ?? []) {
      const data = computeFormulaUpdate(formulas, node);

      if (data) {
        await rawClient.request(
          'mutation FormulaUpdate($id: UUID!, $data: OpportunityUpdateInput!) { updateOpportunity(id: $id, data: $data) { id } }',
          { id: node.id, data },
        );
        updated++;
      }
    }

    after = result.opportunities?.pageInfo?.endCursor ?? null;

    if (!result.opportunities?.pageInfo?.hasNextPage || !after) {
      break;
    }
  }

  return updated;
};

export const applyFormulasToChangedDeals = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<{ id?: string | null }>>,
): Promise<void> => {
  const ids = [...new Set(batch.events.map((event) => event.recordId))];

  if (ids.length === 0) {
    return;
  }

  const client = createRecordClient();

  await applyToOpportunities(await loadFormulas(client), {
    id: { in: ids },
  });
};

export const applyFormulasToAllDeals = async (): Promise<{
  updated: number;
}> => {
  const client = createRecordClient();

  return {
    updated: await applyToOpportunities(await loadFormulas(client), {}),
  };
};
