import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildQuotePdf } from '../build-quote-pdf';
import { printQuote, reprintQuote, reserveQuoteNumber } from '../print-quote';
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

const SECOND_TEMPLATE_ID = '5a04cf2d-8303-4335-9eb6-827bf31500d9';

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

const lineItemsOf = (lineItems: Record<string, unknown>[]) => ({
  lineItems: {
    edges: lineItems.map((lineItem) => ({
      node: {
        quantity: 1,
        unitPrice: { amountMicros: 1_000_000, currencyCode: 'EUR' },
        ...lineItem,
      },
    })),
  },
});

const setUp = (
  quotes: ({ id: string; name: string | null } & Record<string, unknown>)[],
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
    const { store } = setUp([
      ...Array.from({ length: 100 }, (_, index) => ({
        id: `old-${index}`,
        name: `Angebot A-${index + 7}`,
      })),
      { id: 'new', name: null },
    ]);

    mocks.request.mockResolvedValueOnce(lineItemPage(1, null));

    await expect(printQuote('new')).rejects.toThrow('No free quote number');
    expect(store.quotes[100]).toMatchObject({
      name: null,
      hint: expect.stringContaining('Keine freie Angebotsnummer'),
    });
  });
});

describe('printQuote', () => {
  beforeEach(() => {
    mocks.request.mockReset();
    vi.mocked(buildQuotePdf).mockClear();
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
      'updateQuotes',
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

  it('sorts by the order field first, then by age', async () => {
    setUp([{ id: 'new', name: null }]);
    mocks.request.mockResolvedValueOnce(
      lineItemsOf([
        { name: 'oldest' },
        { name: 'second', sortOrder: 2 },
        { name: 'first', sortOrder: 0 },
        { name: 'also second', sortOrder: 2 },
        { name: 'newest', sortOrder: null },
      ]),
    );

    await printQuote('new');

    expect(mocks.request.mock.calls[0][0]).toContain('createdAt: AscNullsLast');
    expect(
      vi.mocked(buildQuotePdf).mock.calls[0][0].lines.map(({ name }) => name),
    ).toEqual(['first', 'second', 'also second', 'oldest', 'newest']);
  });

  it('leaves optional line items out of the totals but prints them', async () => {
    const { store } = setUp([{ id: 'new', name: null }]);

    mocks.request.mockResolvedValueOnce(
      lineItemsOf([
        { name: 'Liege' },
        { name: 'Rollen', isOptional: true, groupLabel: ' Zubehör ' },
      ]),
    );

    await printQuote('new');

    expect(vi.mocked(buildQuotePdf).mock.calls[0][0].lines).toMatchObject([
      { name: 'Liege', isOptional: false, groupLabel: '' },
      { name: 'Rollen', isOptional: true, groupLabel: 'Zubehör' },
    ]);
    expect(store.quotes[0]).toMatchObject({
      netTotal: { amountMicros: 1_000_000, currencyCode: 'EUR' },
      taxTotal: { amountMicros: 190_000, currencyCode: 'EUR' },
      grossTotal: { amountMicros: 1_190_000, currencyCode: 'EUR' },
    });
    expect(
      JSON.parse(store.quotes[0].itemsSnapshotJson as string),
    ).toMatchObject({
      currencyCode: 'EUR',
      lines: [
        { name: 'Liege', totalMicros: 1_000_000, taxPercent: 19 },
        { name: 'Rollen', isOptional: true },
      ],
    });
  });

  it.each([
    [SECOND_TEMPLATE_ID, 'B-1'],
    ['00000000-0000-4000-8000-000000000000', 'A-7'],
    ['not an id', 'A-7'],
    [null, 'A-7'],
  ])('uses template %s or else the oldest', async (templateId, number) => {
    const { store } = setUp([{ id: 'new', name: null, templateId }]);

    store.quoteTemplates.push({
      id: SECOND_TEMPLATE_ID,
      numberPrefix: 'B-',
      nextNumber: 1,
    });
    mocks.request.mockResolvedValueOnce(lineItemPage(1, null));

    await printQuote('new');

    expect(store.quotes[0].name).toBe(`Angebot ${number}`);
  });

  it('keeps the PDF of a quote that is sent during the print', async () => {
    const { store } = setUp([
      { id: 'new', name: 'Angebot A-1', deliveryAddress: 'Lager' },
    ]);

    mocks.request.mockResolvedValueOnce(lineItemPage(1, null));
    vi.mocked(buildQuotePdf).mockImplementationOnce(async () => {
      store.quotes[0].status = 'SENT';

      return new Uint8Array();
    });

    await printQuote('new');

    expect(vi.mocked(buildQuotePdf).mock.calls[0][0].deliveryAddress).toBe(
      'Lager',
    );
    expect(store.quotes[0].file).toBeUndefined();
  });
});

describe('an older PDF', () => {
  const PRINTED = {
    id: 'quote',
    name: 'Angebot A-1',
    file: [{ fileId: 'old' }],
    hint: '',
    printRequestedAt: '2026-01-01T10:00:00Z',
    ...TEXTS,
  };
  const WITHOUT_PRICE = { name: 'Rollen', unitPrice: null };
  const IN_DOLLARS = {
    unitPrice: { amountMicros: 1_000_000, currencyCode: 'USD' },
  };

  beforeEach(() => {
    mocks.request.mockReset();
  });

  it.each([
    [[], 'keine Positionen'],
    [[WITHOUT_PRICE], 'Preis fehlt: Rollen'],
    [[{}, IN_DOLLARS], 'verschiedene Währungen'],
  ])('is withdrawn when %j cannot be printed', async (lineItems, hint) => {
    const { store } = setUp([PRINTED]);

    mocks.request.mockResolvedValueOnce(lineItemsOf(lineItems));

    await printQuote('quote');

    expect(store.quotes[0]).toMatchObject({
      file: [],
      hint: expect.stringContaining(hint),
      printRequestedAt: null,
    });
  });

  it.each([printQuote, reprintQuote])(
    'is withdrawn when the print fails',
    async (print) => {
      const { store } = setUp([PRINTED]);

      mocks.request.mockRejectedValueOnce(new Error('offline'));

      await expect(print('quote')).rejects.toThrow('offline');
      expect(store.quotes[0]).toMatchObject({
        file: [],
        hint: 'Das PDF konnte nicht erzeugt werden',
        printRequestedAt: null,
      });
    },
  );

  it('stays when the quote is sent before the print fails', async () => {
    const { store } = setUp([PRINTED]);

    mocks.request.mockImplementationOnce(async () => {
      store.quotes[0].status = 'SENT';

      throw new Error('offline');
    });

    await expect(printQuote('quote')).rejects.toThrow('offline');
    expect(store.quotes[0]).toMatchObject({ file: PRINTED.file, hint: '' });
  });
});

describe('changes during the print', () => {
  const change = async (
    quote: Record<string, unknown>,
    changes: Record<string, unknown>,
  ) => {
    const { store } = setUp([{ id: 'quote', name: 'Angebot A-1', ...quote }]);

    mocks.request.mockReset();
    mocks.request.mockResolvedValueOnce(lineItemPage(1, null));
    vi.mocked(buildQuotePdf).mockImplementationOnce(async () => {
      Object.assign(store.quotes[0], changes);

      return new Uint8Array();
    });

    await printQuote('quote');

    return store.quotes[0];
  };

  it.each([
    { salutation: 'Hallo' },
    { name: 'Angebot X-1' },
    { opportunity: { id: 'other' } },
    { deliveryAddress: 'Lager' },
    { printRequestedAt: '2026-01-01T10:00:00Z' },
  ])('leave the result to the newer print: %j', async (changes) => {
    const quote = await change({ salutation: 'Guten Tag' }, changes);

    expect(quote).toMatchObject(changes);
    expect(quote.file).toBeUndefined();
  });

  it('keep the request until the newer print ends it', async () => {
    const printRequestedAt = '2026-01-01T10:00:00Z';
    const quote = await change({ printRequestedAt }, { introText: 'Neu' });

    expect(quote.printRequestedAt).toBe(printRequestedAt);

    mocks.request.mockResolvedValueOnce(lineItemPage(1, null));
    await printQuote('quote');

    expect(quote).toMatchObject({
      introText: 'Neu',
      printRequestedAt: null,
      file: [{ fileId: 'file' }],
    });
  });

  it('do not count when they are what this print fills in', async () => {
    const quote = await change(
      { salutation: '' },
      { salutation: 'Sehr geehrte Damen und Herren,' },
    );

    expect(quote.file).toHaveLength(1);
  });

  it('are not overwritten when the quote gets its number', async () => {
    const { store } = setUp([{ id: 'quote', name: null }]);

    mocks.request.mockReset();
    mocks.request.mockImplementationOnce(async () => {
      store.quotes[0].salutation = 'Hallo';

      return lineItemPage(1, null);
    });

    await printQuote('quote');

    expect(store.quotes[0]).toMatchObject({ name: null, salutation: 'Hallo' });
  });
});

describe('reprintQuote', () => {
  const REQUESTED = {
    id: 'quote',
    name: 'Angebot A-1',
    printRequestedAt: '2026-01-01T10:00:00Z',
    itemsSnapshotJson: 'old',
  };

  beforeEach(() => {
    mocks.request.mockReset();
  });

  it('prints a draft from the line items of today', async () => {
    const { store } = setUp([REQUESTED]);

    mocks.request.mockResolvedValueOnce(lineItemsOf([{ name: 'Neu' }]));

    await reprintQuote('quote');

    expect(store.quotes[0]).toMatchObject({
      name: 'Angebot A-1',
      printRequestedAt: null,
      itemsSnapshotJson: expect.stringContaining('Neu'),
    });
  });

  it('leaves a sent quote as it is', async () => {
    const { store } = setUp([{ ...REQUESTED, status: 'SENT' }]);

    await reprintQuote('quote');

    expect(mocks.request).not.toHaveBeenCalled();
    expect(store.quotes[0]).toMatchObject({
      printRequestedAt: null,
      itemsSnapshotJson: 'old',
    });
  });

  it('ends the request with a hint when the print fails', async () => {
    const { store } = setUp([REQUESTED]);

    mocks.request.mockRejectedValueOnce(new Error('offline'));

    await expect(reprintQuote('quote')).rejects.toThrow('offline');
    expect(store.quotes[0]).toMatchObject({
      printRequestedAt: null,
      hint: 'Das PDF konnte nicht erzeugt werden',
    });
  });
});
