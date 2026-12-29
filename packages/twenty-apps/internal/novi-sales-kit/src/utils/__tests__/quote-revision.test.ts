import { describe, expect, it } from 'vitest';
import { buildRevisionNumber, createQuoteRevision } from '../quote-revision';
import {
  createInMemoryRecordClient,
  type StoredRecord,
} from './create-in-memory-record-client';

const NOW = new Date('2026-03-01T10:00:00Z');

const FIRST_ID = '11111111-1111-4111-8111-111111111111';

const QUOTE: StoredRecord = {
  id: FIRST_ID,
  name: 'Angebot A26-1102',
  status: 'SENT',
  versionNumber: 1,
  opportunityId: 'deal',
  quoteDate: '2026-01-01',
  validUntil: '2026-01-31',
  recipient: 'Praxis',
  salutation: 'Guten Tag,',
  introText: 'Intro',
  deliveryTime: '4 Wochen',
  closingText: 'Schluss',
  deliveryAddress: 'Lager',
  templateId: 'template',
};

describe('buildRevisionNumber', () => {
  it.each([
    ['A26-1102', 1, 2, 'A26-1102-v2'],
    ['A26-1102-v2', 2, 3, 'A26-1102-v3'],
    ['A-v1', 1, 2, 'A-v1-v2'],
    ['Eigene Nummer', 2, 3, 'Eigene Nummer-v3'],
  ])('turns %s version %i into version %i', (number, from, to, expected) => {
    expect(buildRevisionNumber(number, from, to)).toBe(expected);
  });
});

describe('createQuoteRevision', () => {
  it('copies the quote as a draft that names its predecessor', async () => {
    const { client, store } = createInMemoryRecordClient({ quotes: [QUOTE] });

    const revisionId = await createQuoteRevision(client, FIRST_ID, NOW);

    expect(store.quotes[0]).toEqual(QUOTE);
    expect(store.quotes[1]).toEqual({
      ...QUOTE,
      id: revisionId,
      name: 'Angebot A26-1102-v2',
      status: 'DRAFT',
      versionNumber: 2,
      previousQuoteId: FIRST_ID,
      quoteDate: '2026-03-01',
      validUntil: '2026-03-31',
    });
  });

  it('skips versions that exist already', async () => {
    const { client, store } = createInMemoryRecordClient({
      quotes: [
        QUOTE,
        { id: 'second', name: 'Angebot A26-1102-v2', versionNumber: 2 },
      ],
    });

    await createQuoteRevision(client, FIRST_ID, NOW);

    expect(store.quotes[2]).toMatchObject({
      name: 'Angebot A26-1102-v3',
      versionNumber: 3,
      previousQuoteId: FIRST_ID,
    });
  });

  describe('when the id of the new version is taken', () => {
    const createRejectingClient = (deletedAt: string | null) => {
      const memory = createInMemoryRecordClient({ quotes: [QUOTE] });
      const { mutation } = memory.client;
      let competingId: string | undefined;

      memory.client.mutation = async (selection) => {
        if (competingId !== undefined) {
          return mutation(selection);
        }

        const { data } = (
          selection.createQuote as { __args: { data: StoredRecord } }
        ).__args;

        competingId = data.id;
        memory.store.quotes.push({ ...data, deletedAt });

        throw new Error('duplicate key value');
      };

      return { ...memory, getCompetingId: () => competingId };
    };

    it('opens the version a second click created', async () => {
      const { client, store, getCompetingId } = createRejectingClient(null);

      const revisionId = await createQuoteRevision(client, FIRST_ID, NOW);

      expect(revisionId).toBe(getCompetingId());
      expect(store.quotes).toHaveLength(2);
    });

    it('goes on to the next version when that one was deleted', async () => {
      const { client, store } = createRejectingClient('2026-02-01');

      const revisionId = await createQuoteRevision(client, FIRST_ID, NOW);

      expect(store.quotes[2]).toMatchObject({
        id: revisionId,
        name: 'Angebot A26-1102-v3',
      });
    });
  });

  it('passes on an error that is no conflict', async () => {
    const { client } = createInMemoryRecordClient({ quotes: [QUOTE] });

    client.mutation = async () => {
      throw new Error('offline');
    };

    await expect(createQuoteRevision(client, FIRST_ID, NOW)).rejects.toThrow(
      'offline',
    );
  });

  it('refuses a quote without a number', async () => {
    const { client, mutations } = createInMemoryRecordClient({
      quotes: [{ ...QUOTE, name: null }],
    });

    await expect(createQuoteRevision(client, FIRST_ID, NOW)).rejects.toThrow(
      'has no number',
    );
    expect(mutations).toEqual([]);
  });
});
