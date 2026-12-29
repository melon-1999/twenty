import { describe, expect, it, vi } from 'vitest';
import {
  checkStageRequirements,
  findEmptyImportantFields,
  findUnknownFieldNames,
  findUnknownRuleFields,
  loadStageRequirementContext,
  type StageRequirementContext,
} from '../stage-requirements';

const createContext = (isHintOnly: boolean): StageRequirementContext => ({
  rules: [{ stage: 'CUSTOMER', requiredFields: 'Betrag', isHintOnly }],
  fields: [{ name: 'amount', label: 'Amount', type: 'CURRENCY' }],
  stageOptions: [],
});

const createClient = (amountMicros: number | null) => ({
  query: vi.fn(),
  mutation: vi.fn(),
  executeMutationOrThrow: vi.fn(async () => ({
    opportunity: { id: 'deal', amount: { amountMicros } },
  })),
});

describe('reading the fields of a deal', () => {
  it.each([
    { name: 'required', check: checkStageRequirements, isHintOnly: false },
    { name: 'important', check: findEmptyImportantFields, isHintOnly: true },
  ])(
    'looks up $name fields with the client it was given',
    async ({ check, isHintOnly }) => {
      const context = createContext(isHintOnly);
      const client = createClient(null);

      expect(await check(client, context, 'deal', 'CUSTOMER')).toEqual([
        'Betrag',
      ]);
      expect(client.executeMutationOrThrow).toHaveBeenCalledWith({
        query: expect.stringContaining('amount { amountMicros }'),
        variables: { id: 'deal' },
      });
      expect(
        await check(createClient(1_000_000), context, 'deal', 'CUSTOMER'),
      ).toEqual([]);
    },
  );
});

describe('unknown field names', () => {
  it('finds typos once and accepts API, English and German names', () => {
    expect(
      findUnknownFieldNames(
        'Betrag, amount; Amount\nBetrga, Betrga, Farbe',
        createContext(false).fields,
      ),
    ).toEqual(['Betrga', 'Farbe']);
  });

  it('hints at a typo in a required rule without blocking the move', async () => {
    const context = {
      ...createContext(false),
      rules: [
        { stage: 'CUSTOMER', requiredFields: 'Betrga', isHintOnly: false },
        { stage: 'NEW', requiredFields: 'Farbe', isHintOnly: false },
      ],
    };

    expect(
      await checkStageRequirements(
        createClient(null),
        context,
        'deal',
        'CUSTOMER',
      ),
    ).toEqual([]);
    expect(
      await findEmptyImportantFields(
        createClient(null),
        context,
        'deal',
        'CUSTOMER',
      ),
    ).toEqual([]);
    expect(findUnknownRuleFields(context, 'CUSTOMER')).toEqual(['Betrga']);
    expect(findUnknownRuleFields(context, 'MEETING')).toEqual([]);
  });

  it('logs the rule and the names when the rules are loaded', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await loadStageRequirementContext(
      {
        query: async () => ({
          stageRequirements: {
            edges: [
              { node: { stage: 'Angebot', requiredFields: 'Betrag, Betrga' } },
              { node: { stage: 'Termin', requiredFields: 'Betrag' } },
            ],
          },
        }),
        mutation: vi.fn(),
      },
      {
        query: async () => ({
          objects: {
            edges: [
              {
                node: {
                  nameSingular: 'opportunity',
                  fieldsList: createContext(false).fields,
                },
              },
            ],
          },
        }),
      },
    );

    expect(warn.mock.calls).toEqual([
      ['Stage requirement for "Angebot" names unknown deal fields: Betrga'],
    ]);
    warn.mockRestore();
  });
});
