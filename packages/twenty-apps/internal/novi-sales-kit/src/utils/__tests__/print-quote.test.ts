import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildQuotePdf } from '../build-quote-pdf';
import { printQuote, reserveQuoteNumber } from '../print-quote';
import { hasQuoteInputChanged } from '../quote-input';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({
  client: undefined as unknown,
  request: vi.fn(),
}));

vi.mock('twenty-client-sdk/metadata', () => ({
  MetadataApiClient: class {
    uploadFile = async () => ({ id: 'file' });
  },
}));
vi.mock('../build-quote-pdf', () => ({
  buildQuotePdf: vi.fn(async () => new Uint8Array()),
}));
vi.mock('../metadata-client', () => ({
  createMetadataClient: vi.fn(),
  fetchMetadataObjects: async () => [],
}));
vi.mock('../raw-graphql', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createRawGraphqlClient: () => ({ request: mocks.request }),
}));
vi.mock('../record-client', () => ({
  createRecordClient: () => mocks.client,
  createApplicationRecordClient: () => mocks.client,
}));

const TEMPLATE = { id: 'template', numberPrefix: 'A-', nextNumber: 7 };

const TEXTS = {
  quoteDate: '2026-01-01',
  validUntil: '2026-01-31',
  recipient: 'Praxis',
  salutation: 'Guten Tag',
  introText: '',
  deliveryTime: '',
  closingText: '',
};

const lineItemPage = (count: number, endCursor: string | null) => ({
  lineItems: {
    edges: Array.from({ length: count }, () => ({
      node: {
        name: 'Position',
        quantity: 1,
        unitPrice: { amountMicros: 1_000_000, currencyCode: 'EUR' },
      },
    })),
    pageInfo: { hasNextPage: endCursor !== null, endCursor },
  },
});

const setUp = (
  quotes: { id: string; name: string | null }[],
  hasTemplate = true,
) => {
  const memory = createInMemoryRecordClient({
    quotes: quotes.map((quote) => ({
      status: 'DRAFT',
      opportunity: { id: 'deal' },
      ...quote,
    })),
    quoteTemplates: hasTemplate ? [{ ...TEMPLATE }] : [],
  });

  mocks.client = memory.client;

  return memory;
};

describe('reserveQuoteNumber', () => {
  it('skips a taken number and moves the counter past the new one', async () => {
    const { client, store } = setUp([
      { id: 'old', name: 'Angebot A-7' },
      { id: 'new', name: null },
    ]);

    expect(
      await reserveQuoteNumber(
        client,
        TEMPLATE,
        { id: 'new', name: null },
        TEXTS,
      ),
    ).toBe('A-8');
    expect(store.quotes[1]).toMatchObject({ name: 'Angebot A-8', ...TEXTS });
    expect(store.quoteTemplates[0].nextNumber).toBe(9);
  });

  it.each([true, false])(
    'gives quotes printed at the same time different numbers (template: %s)',
    async (hasTemplate) => {
      const ids = ['one', 'two', 'three'];
      const { client, store } = setUp(
        ids.map((id) => ({ id, name: null })),
        hasTemplate,
      );

      const numbers = await Promise.all(
        ids.map((id) =>
          reserveQuoteNumber(
            client,
            hasTemplate ? TEMPLATE : undefined,
            { id, name: null },
            TEXTS,
          ),
        ),
      );

      expect(new Set(numbers).size).toBe(3);
      expect(store.quotes.map(({ name }) => name)).toEqual(
        numbers.map((number) => `Angebot ${number}`),
      );
    },
  );

  it('keeps one number when the same quote is printed twice', async () => {
    const { client, store } = setUp([{ id: 'new', name: null }]);
    const numbers = await Promise.all(
      [1, 2].map(() =>
        reserveQuoteNumber(client, TEMPLATE, { id: 'new', name: null }, TEXTS),
      ),
    );

    expect(new Set(numbers).size).toBe(1);
    expect(store.quotes[0].name).toBe(`Angebot ${numbers[0]}`);
  });

  it('fails with a hint instead of using a taken number', async () => {
    const { client, store } = setUp([
      ...Array.from({ length: 100 }, (_, index) => ({
        id: `old-${index}`,
        name: `Angebot A-${index + 7}`,
      })),
      { id: 'new', name: null },
    ]);

    await expect(
      reserveQuoteNumber(client, TEMPLATE, { id: 'new', name: null }, TEXTS),
    ).rejects.toThrow('No free quote number');
    expect(store.quotes[100]).toMatchObject({
      name: null,
      hint: expect.stringContaining('Keine freie Angebotsnummer'),
    });
  });
});

describe('printQuote', () => {
  beforeEach(() => {
    mocks.request.mockReset();
  });

  it('prints the line items of every page', async () => {
    const { store } = setUp([{ id: 'new', name: null }]);

    mocks.request
      .mockResolvedValueOnce(lineItemPage(200, 'next'))
      .mockResolvedValueOnce(lineItemPage(30, null));

    await printQuote('new');

    expect(mocks.request.mock.calls.map(([, variables]) => variables)).toEqual([
      { opportunityId: 'deal', after: null },
      { opportunityId: 'deal', after: 'next' },
    ]);
    expect(vi.mocked(buildQuotePdf).mock.calls[0][0].lines).toHaveLength(230);
    expect(store.quotes[0]).toMatchObject({
      name: 'Angebot A-7',
      netTotal: { amountMicros: 230_000_000, currencyCode: 'EUR' },
    });
  });

  it('does not ask for a second print of a new quote', async () => {
    const { store, hooks, mutations } = setUp([{ id: 'new', name: null }]);
    const versions: Record<string, unknown>[] = [];

    hooks.beforeMutation = () => {
      versions.push({ ...store.quotes[0] });
    };
    mocks.request.mockResolvedValueOnce(lineItemPage(1, null));

    await printQuote('new');
    versions.push({ ...store.quotes[0] });

    expect(mutations.map(({ name }) => name)).toEqual([
      'updateQuoteTemplates',
      'updateQuotes',
      'updateQuote',
    ]);
    expect(store.quotes[0]).toMatchObject({
      name: 'Angebot A-7',
      quoteDate: expect.any(String),
      validUntil: expect.any(String),
    });
    expect(
      versions
        .slice(1)
        .map((after, index) => hasQuoteInputChanged(versions[index], after)),
    ).toEqual([false, false, false]);
  });
});
