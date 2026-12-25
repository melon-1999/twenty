import { CoreApiClient } from 'twenty-client-sdk/core';
import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import {
  collectFieldNames,
  evaluateFormula,
  type FormulaNode,
  parseFormula,
} from './formula';
import { createMetadataClient } from './metadata-client';
import { fetchAllPages } from './next-activity';
import { type RawGraphqlClient, serializeSelection } from './raw-graphql';
import {
  createApplicationRecordClient,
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
const PROBABILITY_FIELD = 'probability';

// Number and amount fields the kit writes itself, with the deal fields a
// formula can fill that they are computed from.
const KIT_FIELD_INPUTS: Record<string, string[]> = {
  weightedAmount: ['amount', PROBABILITY_FIELD],
  score: ['amount', PROBABILITY_FIELD],
  lineItemsTotal: [],
};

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

const findCycle = (
  formula: CompiledFormula,
  dependenciesOf: (fieldName: string) => string[],
): string[] | undefined => {
  const target = formula.target.name;
  const visited = new Set<string>();

  const walk = (fieldName: string, path: string[]): string[] | undefined => {
    for (const dependency of dependenciesOf(fieldName)) {
      if (dependency === target) {
        return [...path, dependency];
      }

      if (!visited.has(dependency)) {
        visited.add(dependency);

        const cycle = walk(dependency, [...path, dependency]);

        if (cycle) {
          return cycle;
        }
      }
    }

    return undefined;
  };

  return walk(target, [target]);
};

// Every write starts the formulas again, so two rules that keep changing each
// other's input would never come to rest. Runnable formulas come back ordered
// so that each one follows the formulas it reads.
export const planFormulas = (
  formulas: CompiledFormula[],
): { runnable: CompiledFormula[]; errors: Map<string, string> } => {
  const errors = new Map<string, string>();
  const labels = new Map(
    formulas.flatMap(({ target, operands }) =>
      [target, ...operands.values()].map(
        (field) => [field.name, field.label] as const,
      ),
    ),
  );
  const candidates = formulas.filter(({ ruleId, target }) => {
    if (target.name in KIT_FIELD_INPUTS) {
      errors.set(ruleId, `${target.label} berechnet das Sales Kit selbst`);
    } else if (
      formulas.some(
        (other) => other.ruleId !== ruleId && other.target.name === target.name,
      )
    ) {
      errors.set(ruleId, `Mehrere aktive Formeln füllen ${target.label}`);
    }

    return !errors.has(ruleId);
  });
  const formulaByTarget = new Map(
    candidates.map((formula) => [formula.target.name, formula]),
  );
  const dependenciesOf = (fieldName: string): string[] =>
    KIT_FIELD_INPUTS[fieldName] ??
    [...(formulaByTarget.get(fieldName)?.operands.values() ?? [])].map(
      ({ name }) => name,
    );

  for (const formula of candidates) {
    const cycle = findCycle(formula, dependenciesOf);

    if (cycle) {
      errors.set(
        formula.ruleId,
        `Kreisbezug: ${cycle.map((name) => labels.get(name) ?? name).join(' → ')}`,
      );
    }
  }

  const runnable: CompiledFormula[] = [];
  const visited = new Set<string>();

  const visit = (fieldName: string): void => {
    if (visited.has(fieldName)) {
      return;
    }

    visited.add(fieldName);
    dependenciesOf(fieldName).forEach(visit);

    const formula = formulaByTarget.get(fieldName);

    if (formula && !errors.has(formula.ruleId)) {
      runnable.push(formula);
    }
  };

  candidates.forEach(({ target }) => visit(target.name));

  return { runnable, errors };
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
  const values = { ...record };

  for (const formula of formulas) {
    const result = evaluateFormula(formula.tree, (name) => {
      const field = formula.operands.get(name);

      return field ? readNumber(field, values[field.name]) : null;
    });
    const current = record[formula.target.name];

    if (formula.target.type === 'CURRENCY') {
      const currencyOperand = [...formula.operands.values()].find(
        (field) => field.type === 'CURRENCY',
      );
      const currencyCode =
        (currencyOperand
          ? (values[currencyOperand.name] as CurrencyValue | null)?.currencyCode
          : null) ||
        (current as CurrencyValue | null)?.currencyCode ||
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

      // The kit fills an empty probability again, clearing it would loop.
      if (value === null && formula.target.name === PROBABILITY_FIELD) {
        continue;
      }

      if ((current ?? null) !== value) {
        data[formula.target.name] = value;
      }
    }

    if (formula.target.name in data) {
      values[formula.target.name] = data[formula.target.name];
    }
  }

  return Object.keys(data).length > 0 ? data : undefined;
};

const loadFormulas = async (
  client: RecordClient,
): Promise<CompiledFormula[]> => {
  const rules = await fetchAllPages<FormulaRuleNode>(
    client,
    'formulaFields',
    { isActive: { eq: true } },
    { id: true, targetField: true, formula: true, lastError: true },
  );

  if (rules.length === 0) {
    return [];
  }

  const { fields } = await loadOpportunityFields(createMetadataClient());
  const formulas: CompiledFormula[] = [];
  const errorByRuleId = new Map<string, string>();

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

    if ('error' in compiled) {
      errorByRuleId.set(rule.id, compiled.error);
    } else {
      formulas.push(compiled);
    }
  }

  const { runnable, errors } = planFormulas(formulas);

  for (const rule of rules) {
    const lastError = errorByRuleId.get(rule.id) ?? errors.get(rule.id) ?? null;

    if ((rule.lastError || null) !== lastError) {
      await client.mutation({
        updateFormulaField: {
          __args: { id: rule.id, data: { lastError } },
          id: true,
        },
      });
    }
  }

  return runnable;
};

type ExecutingClient = {
  executeMutationOrThrow: (operation: {
    query: string;
    variables?: Record<string, unknown>;
  }) => Promise<Record<string, unknown>>;
};

// Formula results count for the whole team, so they must not depend on which
// fields the member who changed the deal may see.
const createApplicationRawGraphqlClient = (): RawGraphqlClient => {
  const client = new CoreApiClient({
    runAs: 'application',
  }) as unknown as ExecutingClient;

  return {
    request: (query, variables) =>
      client.executeMutationOrThrow({ query, variables }),
  };
};

const PAGE_SIZE = 200;
// The functions that go over every deal are stopped after 300 seconds.
const MAX_RUN_MS = 240 * 1000;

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

  const deadline = Date.now() + MAX_RUN_MS;
  const rawClient = createApplicationRawGraphqlClient();
  const fieldSelection = serializeSelection(buildFormulaSelection(formulas));
  let after: string | null = null;
  let checked = 0;
  let updated = 0;

  do {
    const result = (await rawClient.request(
      `query FormulaDeals($filter: OpportunityFilterInput, $after: String) { opportunities(filter: $filter, first: ${PAGE_SIZE}, after: $after) { edges { node { id ${fieldSelection} } } pageInfo { hasNextPage endCursor } } }`,
      { filter, after },
    )) as OpportunityPage;

    for (const { node } of result.opportunities?.edges ?? []) {
      if (Date.now() > deadline) {
        console.warn(
          `Formula fields stopped early after ${checked} deals although more exist`,
        );

        return updated;
      }

      const data = computeFormulaUpdate(formulas, node);

      checked++;

      if (data) {
        await rawClient.request(
          'mutation FormulaUpdate($id: UUID!, $data: OpportunityUpdateInput!) { updateOpportunity(id: $id, data: $data) { id } }',
          { id: node.id, data },
        );
        updated++;
      }
    }

    after = result.opportunities?.pageInfo?.hasNextPage
      ? (result.opportunities.pageInfo.endCursor ?? null)
      : null;
  } while (after);

  return updated;
};

type DealEvent = ObjectRecordEvent<{ id?: string | null }>;

// Without a list of updated fields the deal is new.
const hasFormulaFieldChanged = (
  event: DealEvent,
  formulaFieldNames: Set<string>,
): boolean => {
  const updatedFields =
    'updatedFields' in event.properties
      ? event.properties.updatedFields
      : undefined;

  return (
    updatedFields === undefined ||
    updatedFields.some((fieldName) => formulaFieldNames.has(fieldName))
  );
};

export const applyFormulasToChangedDeals = async (
  batch: DatabaseEventBatchPayload<DealEvent>,
): Promise<void> => {
  const formulas = await loadFormulas(createApplicationRecordClient());
  // The target counts too, so that a result someone typed over is restored.
  const formulaFieldNames = new Set(
    formulas.flatMap(({ target, operands }) => [
      target.name,
      ...[...operands.values()].map(({ name }) => name),
    ]),
  );
  const ids = [
    ...new Set(
      batch.events
        .filter((event) => hasFormulaFieldChanged(event, formulaFieldNames))
        .map((event) => event.recordId),
    ),
  ];

  if (ids.length > 0) {
    await applyToOpportunities(formulas, { id: { in: ids } });
  }
};

export const applyFormulasToAllDeals = async (): Promise<{
  updated: number;
}> => ({
  updated: await applyToOpportunities(
    await loadFormulas(createApplicationRecordClient()),
    {},
  ),
});
