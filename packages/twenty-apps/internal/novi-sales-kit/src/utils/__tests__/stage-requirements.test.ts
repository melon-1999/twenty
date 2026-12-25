import { describe, expect, it, vi } from 'vitest';
import {
  checkStageRequirements,
  findEmptyImportantFields,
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
