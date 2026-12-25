import { describe, expect, it, vi } from 'vitest';
import { convertLead } from '../convert-lead';
import { type RecordClient } from '../record-client';
import { buildStableUuid } from '../stable-uuid';
import {
  createInMemoryRecordClient,
  type StoredRecord,
} from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({
  client: undefined as unknown,
  applicationClient: undefined as unknown,
}));

vi.mock('../record-client', () => ({
  createRecordClient: () => mocks.client,
  createApplicationRecordClient: () => mocks.applicationClient,
}));

const PERSON_ID = buildStableUuid('lead-conversion-person', 'lead', '0');
const COMPANY_ID = buildStableUuid('lead-conversion-company', 'lead', '0');
const DEAL_ID = buildStableUuid('lead-conversion-opportunity', 'lead', '0');

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString();

// Hides deleted records like the server does, unless the filter asks for them.
const createApplicationClient = (client: RecordClient) => {
  const applicationMutations: string[] = [];
  const applicationClient: RecordClient = {
    query: async (selection) => {
      const [[name, value]] = Object.entries(selection);
      const { __args, ...rest } = value as {
        __args: { filter: { and?: Record<string, unknown>[] } };
      };
      const parts = __args.filter.and ?? [__args.filter];
      const kept = parts.filter((part) => !('or' in part));

      return client.query({
        [name]: {
          ...rest,
          __args: {
            ...__args,
            filter: {
              and:
                kept.length < parts.length
                  ? kept
                  : [...kept, { deletedAt: { is: 'NULL' } }],
            },
          },
        },
      });
    },
    mutation: async (selection) => {
      applicationMutations.push(...Object.keys(selection));

      return client.mutation(selection);
    },
  };

  return { applicationClient, applicationMutations };
};

const setUp = (lead: object = {}, people: StoredRecord[] = []) => {
  const memory = createInMemoryRecordClient({
    leads: [
      {
        id: 'lead',
        name: 'Praxis Blum',
        firstName: 'Eva',
        lastName: 'Blum',
        companyName: 'Blum GmbH',
        email: { primaryEmail: 'Eva@blum.de' },
        status: 'QUALIFIED',
        ownerId: 'anna',
        opportunityId: null,
        updatedAt: minutesAgo(10),
        ...lead,
      },
    ],
    people,
    companies: [],
    opportunities: [],
  });

  const { applicationClient, applicationMutations } = createApplicationClient(
    memory.client,
  );

  mocks.client = memory.client;
  mocks.applicationClient = applicationClient;

  // The server stamps every write.
  memory.hooks.beforeMutation = (name, args) => {
    if (name === 'updateLeads' || name === 'updateLead') {
      args.data = { ...args.data, updatedAt: new Date().toISOString() };
    }
  };

  return { ...memory, applicationMutations };
};

describe('convertLead', () => {
  it('creates person, company and deal and links them', async () => {
    const { store } = setUp();

    await convertLead('lead');

    expect(store.companies).toEqual([{ id: COMPANY_ID, name: 'Blum GmbH' }]);
    expect(store.people[0]).toMatchObject({
      name: { firstName: 'Eva', lastName: 'Blum' },
      companyId: COMPANY_ID,
    });
    expect(store.opportunities[0]).toMatchObject({
      name: 'Praxis Blum',
      companyId: COMPANY_ID,
      pointOfContactId: PERSON_ID,
      ownerId: 'anna',
    });
    expect(store.leads[0]).toMatchObject({
      status: 'CONVERTED',
      opportunityId: DEAL_ID,
    });
  });

  it.each(['', '   ', null])(
    'creates no company for the company name "%s"',
    async (companyName) => {
      const { store } = setUp({ companyName });

      await convertLead('lead');

      expect(store.companies).toEqual([]);
      expect(store.opportunities[0].companyId).toBeNull();
    },
  );

  it('reuses the person and company that already have the email', async () => {
    const { store } = setUp({}, [
      {
        id: 'eva',
        emails: { primaryEmail: 'eva@blum.de' },
        companyId: 'blum',
      },
    ]);

    await convertLead('lead');

    expect(store.people).toHaveLength(1);
    expect(store.companies).toEqual([]);
    expect(store.opportunities[0]).toMatchObject({
      companyId: 'blum',
      pointOfContactId: 'eva',
    });
  });

  it('gives a known person without a company the new one', async () => {
    const { store } = setUp({}, [
      { id: 'eva', emails: { primaryEmail: 'eva@blum.de' }, companyId: null },
    ]);

    await convertLead('lead');

    expect(store.people[0].companyId).toBe(COMPANY_ID);
  });

  it('links the company as the application', async () => {
    const { applicationMutations } = setUp();

    await convertLead('lead');

    expect(applicationMutations).toEqual(['updatePerson']);
  });

  it.each([
    { status: 'CONVERTED', updatedAt: minutesAgo(1) },
    { status: 'CONVERTED', opportunityId: 'deal' },
    { opportunityId: 'deal' },
  ])('rejects a lead that is already converted: %o', async (lead) => {
    const { mutations } = setUp(lead);

    await expect(convertLead('lead')).rejects.toThrow('bereits umgewandelt');
    expect(mutations).toEqual([]);
  });

  it('converts once when started twice', async () => {
    const { store } = setUp();
    const results = await Promise.allSettled([
      convertLead('lead'),
      convertLead('lead'),
    ]);

    expect(results.map(({ status }) => status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
    expect(store.opportunities).toHaveLength(1);
  });

  it('creates no company and reopens the lead when the person fails', async () => {
    const { store, hooks } = setUp();

    hooks.beforeMutation = (name) => {
      if (name === 'createPerson') {
        throw new Error('rejected');
      }
    };

    await expect(convertLead('lead')).rejects.toThrow('rejected');
    expect(store.companies).toEqual([]);
    expect(store.leads[0].status).toBe('QUALIFIED');
  });

  it.each(['updatePerson', 'createOpportunity'])(
    'creates nothing twice when retried after %s failed',
    async (failingMutation) => {
      const { store, hooks } = setUp();
      const stamp = hooks.beforeMutation;

      hooks.beforeMutation = (name) => {
        if (name === failingMutation) {
          throw new Error('rejected');
        }
      };
      await expect(convertLead('lead')).rejects.toThrow('rejected');

      hooks.beforeMutation = stamp;
      await convertLead('lead');

      expect(store.people).toHaveLength(1);
      expect(store.companies).toHaveLength(1);
      expect(store.opportunities).toHaveLength(1);
      expect(store.people[0].companyId).toBe(COMPANY_ID);
    },
  );

  it('resumes a conversion that died before the lead got its deal', async () => {
    const { store } = setUp({ status: 'CONVERTED', email: null }, [
      { id: PERSON_ID, companyId: null },
    ]);

    store.companies.push({ id: COMPANY_ID });
    store.opportunities.push({ id: DEAL_ID });

    expect(await convertLead('lead')).toEqual({
      personId: PERSON_ID,
      companyId: COMPANY_ID,
      opportunityId: DEAL_ID,
    });
    expect(store.people).toHaveLength(1);
    expect(store.companies).toHaveLength(1);
    expect(store.opportunities).toHaveLength(1);
    expect(store.leads[0].opportunityId).toBe(DEAL_ID);
  });

  it('resumes once when two members retry at the same time', async () => {
    const { store } = setUp({ status: 'CONVERTED' });
    const results = await Promise.allSettled([
      convertLead('lead'),
      convertLead('lead'),
    ]);

    expect(results.map(({ status }) => status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
    expect(store.opportunities).toHaveLength(1);
  });

  it('creates a new deal when the previous one was deleted', async () => {
    const { store } = setUp();

    store.opportunities.push({ id: DEAL_ID, deletedAt: minutesAgo(5) });

    const { opportunityId } = await convertLead('lead');

    expect(opportunityId).not.toBe(DEAL_ID);
    expect(store.opportunities.map(({ id }) => id)).toEqual([
      DEAL_ID,
      opportunityId,
    ]);
  });
});
