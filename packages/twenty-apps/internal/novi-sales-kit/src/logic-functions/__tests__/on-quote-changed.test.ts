import { beforeEach, describe, expect, it, vi } from 'vitest';
import onQuoteChanged from '../on-quote-changed';

const mocks = vi.hoisted(() => ({
  printQuote: vi.fn(),
  reprintQuote: vi.fn(),
  syncQuoteStatus: vi.fn(),
}));

vi.mock('../../utils/print-quote', () => ({
  printQuote: mocks.printQuote,
  reprintQuote: mocks.reprintQuote,
}));
vi.mock('../../utils/quote-status-sync', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  syncQuoteStatus: mocks.syncQuoteStatus,
}));

const run = (properties: { before?: object; after?: object }) =>
  (onQuoteChanged.config.handler as (batch: unknown) => Promise<void>)({
    events: [{ recordId: 'quote', workspaceMemberId: 'member', properties }],
  });

const DRAFT = { name: 'Angebot A-7', status: 'DRAFT' };

describe('on-quote-changed', () => {
  beforeEach(() => vi.clearAllMocks());

  it('prints a new quote without touching the deal', async () => {
    await run({ after: { ...DRAFT, status: 'SENT' } });

    expect(mocks.printQuote).toHaveBeenCalledExactlyOnceWith('quote');
    expect(mocks.syncQuoteStatus).not.toHaveBeenCalled();
  });

  it('syncs the deal only when the status changes', async () => {
    const after = { ...DRAFT, status: 'SENT' };

    await run({ before: DRAFT, after });
    await run({ before: after, after });

    expect(mocks.syncQuoteStatus).toHaveBeenCalledExactlyOnceWith({
      recordId: 'quote',
      workspaceMemberId: 'member',
      after,
    });
    expect(mocks.printQuote).not.toHaveBeenCalled();
  });

  it('prints once when a request comes with changed texts', async () => {
    await run({
      before: DRAFT,
      after: {
        ...DRAFT,
        introText: 'Neu',
        printRequestedAt: '2026-01-01T10:00:00Z',
      },
    });

    expect(mocks.reprintQuote).toHaveBeenCalledExactlyOnceWith('quote');
    expect(mocks.printQuote).not.toHaveBeenCalled();
  });

  it('goes on after a failure and fails the run at the end', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const change = {
      before: DRAFT,
      after: { ...DRAFT, status: 'SENT', introText: 'Neu' },
    };

    mocks.syncQuoteStatus.mockRejectedValueOnce(new Error('sync'));
    mocks.printQuote.mockRejectedValueOnce(new Error('print'));

    await expect(
      (onQuoteChanged.config.handler as (batch: unknown) => Promise<void>)({
        events: ['one', 'two'].map((recordId) => ({
          recordId,
          properties: change,
        })),
      }),
    ).rejects.toThrow('sync');

    expect(mocks.syncQuoteStatus).toHaveBeenCalledTimes(2);
    expect(mocks.printQuote.mock.calls).toEqual([['one'], ['two']]);
    consoleError.mockRestore();
  });

  it('ignores a deleted quote', async () => {
    await run({
      before: DRAFT,
      after: { ...DRAFT, status: 'SENT', deletedAt: '2026-01-01' },
    });

    expect(mocks.syncQuoteStatus).not.toHaveBeenCalled();
  });
});
