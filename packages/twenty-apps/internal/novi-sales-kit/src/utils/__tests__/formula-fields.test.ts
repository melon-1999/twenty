import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyFormulasToAllDeals,
  applyFormulasToChangedDeals,
  compileFormula,
  type CompiledFormula,
  computeFormulaUpdate,
  planFormulas,
} from '../formula-fields';
import { type RequirementField } from '../stage-requirements';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({
  client: undefined as unknown,
  request: vi.fn(),
  runAs: [] as (string | undefined)[],
}));

vi.mock('twenty-client-sdk/core', () => ({
  CoreApiClient: class {
    constructor(options?: { runAs?: string }) {
      mocks.runAs.push(options?.runAs);
    }
    executeMutationOrThrow = mocks.request;
  },
}));
vi.mock('../metadata-client', () => ({ createMetadataClient: vi.fn() }));
vi.mock('../record-client', () => ({
  createApplicationRecordClient: () => mocks.client,
}));
vi.mock('../stage-requirements', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  loadOpportunityFields: async () => ({ fields: FIELDS, stageOptions: [] }),
}));

const field = (
  name: string,
  label: string,
  type: string,
): RequirementField => ({
  name,
  label,
  type,
});

const FIELDS = [
  field('amount', 'Amount', 'CURRENCY'),
  field('margin', 'Margin', 'CURRENCY'),
  field('cost', 'Cost', 'CURRENCY'),
  field('weightedAmount', 'Weighted amount', 'CURRENCY'),
  field('lineItemsTotal', 'Line items total', 'CURRENCY'),
  field('probability', 'Probability', 'NUMBER'),
  field('factor', 'Factor', 'NUMBER'),
];

const compile = (
  ruleId: string,
  targetField: string,
  formula: string,
): CompiledFormula => {
  const compiled = compileFormula({ id: ruleId, targetField, formula }, FIELDS);

  if ('error' in compiled) {
    throw new Error(compiled.error);
  }

  return compiled;
};

const euro = (amount: number, currencyCode = 'EUR') => ({
  amountMicros: amount * 1_000_000,
  currencyCode,
});

describe('planFormulas', () => {
  it('rejects formulas that read each other', () => {
    const { runnable, errors } = planFormulas([
      compile('a', 'margin', 'cost + 1'),
      compile('b', 'cost', 'margin + 1'),
      compile('c', 'factor', 'margin * 2'),
    ]);

    expect(runnable.map(({ ruleId }) => ruleId)).toEqual(['c']);
    expect(errors.get('a')).toBe('Kreisbezug: Margin → Cost → Margin');
    expect(errors.get('b')).toBe('Kreisbezug: Cost → Margin → Cost');
  });

  it('finds a cycle through a field the kit computes', () => {
    const { runnable, errors } = planFormulas([
      compile('a', 'amount', 'weightedAmount * 2'),
    ]);

    expect(runnable).toEqual([]);
    expect(errors.get('a')).toBe(
      'Kreisbezug: Amount → Weighted amount → Amount',
    );
  });

  it('rejects every formula of a target that has more than one', () => {
    const { runnable, errors } = planFormulas([
      compile('a', 'margin', 'cost + 1'),
      compile('b', 'margin', 'cost + 2'),
    ]);

    expect(runnable).toEqual([]);
    expect([...errors.keys()]).toEqual(['a', 'b']);
    expect(errors.get('a')).toContain('Mehrere aktive Formeln');
  });

  it.each(['weightedAmount', 'lineItemsTotal'])(
    'does not let a formula fill %s, which the kit fills',
    (target) => {
      const { runnable, errors } = planFormulas([compile('a', target, 'cost')]);

      expect(runnable).toEqual([]);
      expect(errors.get('a')).toContain('berechnet das Sales Kit selbst');
    },
  );

  it('orders a chain so that a formula sees the new value it reads', () => {
    const { runnable } = planFormulas([
      compile('second', 'factor', 'margin * 2'),
      compile('first', 'margin', 'cost + 1'),
    ]);

    expect(runnable.map(({ ruleId }) => ruleId)).toEqual(['first', 'second']);
    expect(
      computeFormulaUpdate(runnable, {
        cost: euro(1),
        margin: euro(50),
        factor: 100,
      }),
    ).toEqual({ margin: euro(2), factor: 4 });
  });
});

describe('computeFormulaUpdate', () => {
  it('updates an amount when only the currency changed', () => {
    expect(
      computeFormulaUpdate([compile('a', 'margin', 'cost')], {
        cost: euro(1, 'USD'),
        margin: euro(1),
      }),
    ).toEqual({ margin: euro(1, 'USD') });
  });

  it('settles when the operand has an empty currency', () => {
    expect(
      computeFormulaUpdate([compile('a', 'margin', 'cost')], {
        cost: { amountMicros: 1_000_000, currencyCode: '' },
        margin: euro(1),
      }),
    ).toBeUndefined();
  });

  it('leaves the probability alone when its formula has no result', () => {
    expect(
      computeFormulaUpdate([compile('a', 'probability', 'factor * 2')], {
        factor: null,
        probability: 50,
      }),
    ).toBeUndefined();
  });
});

const setRules = (
  rules: { id: string; targetField: string; formula: string }[],
) => {
  const memory = createInMemoryRecordClient({
    formulaFields: rules.map((rule) => ({
      ...rule,
      isActive: true,
      lastError: null,
    })),
  });

  mocks.client = memory.client;

  return memory;
};

describe('applyFormulasToChangedDeals', () => {
  const updated = (updatedFields: string[]) =>
    ({
      events: [
        {
          recordId: 'deal',
          properties: { updatedFields, before: {}, after: {} },
        },
      ],
    }) as unknown as Parameters<typeof applyFormulasToChangedDeals>[0];

  beforeEach(() => {
    mocks.runAs.length = 0;
    mocks.request.mockReset();
    mocks.request.mockResolvedValue({
      opportunities: {
        edges: [{ node: { id: 'deal', cost: euro(1), margin: null } }],
      },
    });
  });

  it('skips deals whose operands and target did not change', async () => {
    setRules([{ id: 'a', targetField: 'margin', formula: 'cost + 1' }]);

    await applyFormulasToChangedDeals(updated(['factor', 'stage']));

    expect(mocks.request).not.toHaveBeenCalled();
  });

  it('restores a result that was overwritten by hand', async () => {
    setRules([{ id: 'a', targetField: 'margin', formula: 'cost + 1' }]);
    mocks.request.mockResolvedValue({
      opportunities: {
        edges: [{ node: { id: 'deal', cost: euro(1), margin: euro(99) } }],
      },
    });

    await applyFormulasToChangedDeals(updated(['margin']));

    expect(mocks.request).toHaveBeenLastCalledWith(
      expect.objectContaining({
        variables: { id: 'deal', data: { margin: euro(2) } },
      }),
    );
  });

  it('does not write again after its own write', async () => {
    setRules([{ id: 'a', targetField: 'margin', formula: 'cost + 1' }]);
    mocks.request.mockResolvedValue({
      opportunities: {
        edges: [{ node: { id: 'deal', cost: euro(1), margin: euro(2) } }],
      },
    });

    await applyFormulasToChangedDeals(updated(['margin']));

    expect(mocks.request).toHaveBeenCalledTimes(1);
  });

  it('writes the result as the application', async () => {
    setRules([{ id: 'a', targetField: 'margin', formula: 'cost + 1' }]);

    await applyFormulasToChangedDeals(updated(['cost']));

    expect(mocks.request).toHaveBeenLastCalledWith(
      expect.objectContaining({
        variables: { id: 'deal', data: { margin: euro(2) } },
      }),
    );
    expect(mocks.runAs).toEqual(['application']);
  });

  it('records the error of a cycle and touches no deal', async () => {
    const { store } = setRules([
      { id: 'a', targetField: 'margin', formula: 'cost + 1' },
      { id: 'b', targetField: 'cost', formula: 'margin + 1' },
    ]);

    await applyFormulasToChangedDeals(updated(['cost']));

    expect(mocks.request).not.toHaveBeenCalled();
    expect(store.formulaFields.map(({ lastError }) => lastError)).toEqual([
      expect.stringContaining('Kreisbezug'),
      expect.stringContaining('Kreisbezug'),
    ]);
  });
});

describe('applyFormulasToAllDeals', () => {
  const serveDeals = (count: number) => {
    const written: string[] = [];

    mocks.request.mockReset();
    mocks.request.mockImplementation(
      async ({
        variables,
      }: {
        variables: { id?: string; after?: string | null };
      }) => {
        if (variables.id) {
          written.push(variables.id);

          return {};
        }

        const start = Number(variables.after ?? 0);
        const end = Math.min(start + 200, count);

        return {
          opportunities: {
            edges: Array.from({ length: end - start }, (_, index) => ({
              node: {
                id: `deal-${start + index}`,
                cost: euro(1),
                margin: null,
              },
            })),
            pageInfo: { hasNextPage: end < count, endCursor: String(end) },
          },
        };
      },
    );

    return written;
  };

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('reaches every deal of a large workspace', async () => {
    setRules([{ id: 'a', targetField: 'margin', formula: 'cost + 1' }]);
    const written = serveDeals(5_300);

    expect(await applyFormulasToAllDeals()).toEqual({ updated: 5_300 });
    expect(new Set(written).size).toBe(5_300);
  });

  it('stops with a warning before the function times out', async () => {
    vi.useFakeTimers();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    setRules([{ id: 'a', targetField: 'margin', formula: 'cost + 1' }]);
    serveDeals(400);

    const serve = mocks.request.getMockImplementation();

    mocks.request.mockImplementation(async (operation) => {
      vi.advanceTimersByTime(1_000);

      return serve?.(operation);
    });

    const { updated } = await applyFormulasToAllDeals();

    expect(updated).toBeGreaterThan(200);
    expect(updated).toBeLessThan(300);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('stopped early'));
  });

  it('applies formulas beyond the first page of rules', async () => {
    setRules([
      ...Array.from({ length: 200 }, (_, index) => ({
        id: `broken-${index}`,
        targetField: 'unknown',
        formula: 'cost',
      })),
      { id: 'last', targetField: 'margin', formula: 'cost + 1' },
    ]);
    serveDeals(1);

    expect(await applyFormulasToAllDeals()).toEqual({ updated: 1 });
  });
});
