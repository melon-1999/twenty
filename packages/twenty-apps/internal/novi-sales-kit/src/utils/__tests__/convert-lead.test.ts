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

const toPattern = (likePattern: string) =>
  new RegExp(
    `^${likePattern.replace(/\\(.)|%|[.*+?^${}()|[\]]/g, (match, escaped) =>
      match === '%' ? '.*' : `\\${escaped ?? match}`,
    )}$`,
    'i',
  );

type CompanyFilter = {
  name?: { ilike: string };
  domainName?: { primaryLinkUrl: { ilike: string } };
};

const matchesCompanySearch = (
  company: StoredRecord,
  { name, domainName }: CompanyFilter,
) =>
  !company.deletedAt &&
  (name
    ? toPattern(name.ilike).test(String(company.name ?? ''))
    : toPattern(domainName?.primaryLinkUrl.ilike ?? '').test(
        (company.domainName as { primaryLinkUrl?: string } | undefined)
          ?.primaryLinkUrl ?? '',
      ));

// Hides deleted records like the server does, unless the filter asks for them.
const createApplicationClient = (
  client: RecordClient,
  companies: StoredRecord[],
) => {
  const applicationMutations: string[] = [];
  const applicationClient: RecordClient = {
    query: async (selection) => {
      const [[name, value]] = Object.entries(selection);
      const { __args, ...rest } = value as {
        __args: { filter: { and?: Record<string, unknown>[] } };
      };

      if ('name' in __args.filter || 'domainName' in __args.filter) {
        return {
          [name]: {
            edges: companies
              .filter((company) =>
                matchesCompanySearch(company, __args.filter as CompanyFilter),
              )
              .map((node) => ({ node })),
          },
        };
      }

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

const setUp = (
  lead: object = {},
  people: StoredRecord[] = [],
  records: Record<string, StoredRecord[]> = {},
) => {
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
    notes: [],
    taskTargets: [],
    noteTargets: [],
    ...records,
  });

  const { applicationClient, applicationMutations } = createApplicationClient(
    memory.client,
    memory.store.companies,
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

  it('returns the ids of the created records', async () => {
    setUp();

    expect(await convertLead('lead')).toEqual({
      personId: PERSON_ID,
      companyId: COMPANY_ID,
      opportunityId: DEAL_ID,
    });
  });

  describe('phone', () => {
    const primaryPhone = {
      primaryPhoneNumber: '1711234567',
      primaryPhoneCountryCode: 'DE',
      primaryPhoneCallingCode: '+49',
    };
    const phone = { ...primaryPhone, additionalPhones: null };
    const knownPerson = (phones: object | null) => ({
      id: 'eva',
      emails: { primaryEmail: 'eva@blum.de' },
      companyId: 'blum',
      phones,
    });

    it('goes to the new person', async () => {
      const { store } = setUp({ phone });

      await convertLead('lead');

      expect(store.people[0].phones).toEqual(primaryPhone);
    });

    it.each([null, { primaryPhoneNumber: '' }])(
      'goes to a known person with the phones %o',
      async (phones) => {
        const { store } = setUp({ phone }, [knownPerson(phones)]);

        await convertLead('lead');

        expect(store.people[0].phones).toEqual(primaryPhone);
      },
    );

    it('does not replace the phone of a known person', async () => {
      const phones = { primaryPhoneNumber: '30999' };
      const { store } = setUp({ phone }, [knownPerson(phones)]);

      await convertLead('lead');

      expect(store.people[0].phones).toEqual(phones);
    });
  });

  describe('existing companies', () => {
    const company = (id: string, name: string, primaryLinkUrl = '') => ({
      id,
      name,
      domainName: { primaryLinkUrl },
    });
    const convertWith = async (
      companies: StoredRecord[],
      lead: object = {},
    ) => {
      const { store } = setUp(lead, [], { companies });
      const { companyId } = await convertLead('lead');

      return { companyId, companyCount: store.companies.length };
    };

    it.each(['blum.de', 'https://www.blum.de/kontakt', 'http://BLUM.de'])(
      'reuses the company with the website %s',
      async (website) => {
        expect(
          await convertWith([company('blum', 'Praxis am Markt', website)]),
        ).toEqual({ companyId: 'blum', companyCount: 1 });
      },
    );

    it.each(['https://notblum.de', 'https://blum.de.example.com'])(
      'does not take the website %s for the same domain',
      async (website) => {
        expect(await convertWith([company('other', 'Other', website)])).toEqual(
          { companyId: COMPANY_ID, companyCount: 2 },
        );
      },
    );

    it('does not match a freemail domain', async () => {
      expect(
        await convertWith([company('gmx', 'GMX', 'https://gmx.de')], {
          email: { primaryEmail: 'Eva@GMX.de' },
        }),
      ).toEqual({ companyId: COMPANY_ID, companyCount: 2 });
    });

    it('reuses the company with the same name in other case', async () => {
      expect(await convertWith([company('blum', 'BLUM gmbh')])).toEqual({
        companyId: 'blum',
        companyCount: 1,
      });
    });

    it('takes wildcards in the name literally', async () => {
      expect(
        await convertWith([company('other', 'Blum GmbH')], {
          companyName: 'Blum%',
        }),
      ).toEqual({ companyId: COMPANY_ID, companyCount: 2 });
    });

    it('creates a company when several have the name', async () => {
      expect(
        await convertWith([
          company('first', 'Blum GmbH'),
          company('second', 'Blum GmbH'),
        ]),
      ).toEqual({ companyId: COMPANY_ID, companyCount: 3 });
    });

    it('does not reuse a deleted company', async () => {
      expect(
        await convertWith([
          { ...company('blum', 'Blum GmbH'), deletedAt: minutesAgo(5) },
        ]),
      ).toEqual({ companyId: COMPANY_ID, companyCount: 2 });
    });
  });

  describe('message, tasks and notes', () => {
    it('copies message and source to a note on the deal', async () => {
      const { store } = setUp({
        message: 'Zwei Liegen\n[Link](http://example.com)',
        source: 'WEBSITE',
      });

      await convertLead('lead');

      expect(store.notes).toEqual([
        {
          id: expect.any(String),
          title: 'Aus Lead: Praxis Blum',
          bodyV2: {
            markdown:
              '**Quelle:** Website\n\nZwei Liegen  \n\\[Link\\](http://example.com)',
          },
        },
      ]);
      expect(store.noteTargets).toMatchObject([
        { noteId: store.notes[0].id, targetOpportunityId: DEAL_ID },
      ]);
    });

    it('creates no note without message and source', async () => {
      const { store } = setUp({ message: ' ' });

      await convertLead('lead');

      expect(store.notes).toEqual([]);
    });

    const LEAD_ACTIVITIES = {
      taskTargets: [
        {
          id: 'open',
          taskId: 'open-task',
          targetLeadId: 'lead',
          task: { status: 'TODO' },
        },
        {
          id: 'done',
          taskId: 'done-task',
          targetLeadId: 'lead',
          task: { status: 'DONE' },
        },
        {
          id: 'other',
          taskId: 'other-task',
          targetLeadId: 'other-lead',
          task: { status: 'TODO' },
        },
      ],
      noteTargets: [
        {
          id: 'note',
          noteId: 'lead-note',
          targetLeadId: 'lead',
          note: { id: 'lead-note' },
        },
      ],
    };
    const linkedToDeal = (targets: StoredRecord[], idField: string) =>
      targets
        .filter(({ targetOpportunityId }) => targetOpportunityId === DEAL_ID)
        .map((target) => target[idField]);

    it('links open tasks and notes of the lead to the deal', async () => {
      const { store } = setUp({}, [], LEAD_ACTIVITIES);

      await convertLead('lead');

      expect(linkedToDeal(store.taskTargets, 'taskId')).toEqual(['open-task']);
      expect(linkedToDeal(store.noteTargets, 'noteId')).toEqual(['lead-note']);
      expect(store.taskTargets[0].targetLeadId).toBe('lead');
    });

    it('links and copies nothing twice when retried', async () => {
      const { store, hooks } = setUp({ message: 'Hallo' }, [], LEAD_ACTIVITIES);
      const stamp = hooks.beforeMutation;
      let noteTargetCount = 0;

      hooks.beforeMutation = (name) => {
        if (name === 'createNoteTarget' && ++noteTargetCount === 2) {
          throw new Error('rejected');
        }
      };
      await expect(convertLead('lead')).rejects.toThrow('rejected');

      hooks.beforeMutation = stamp;
      await convertLead('lead');

      expect(store.notes).toHaveLength(1);
      expect(linkedToDeal(store.taskTargets, 'taskId')).toEqual(['open-task']);
      expect(linkedToDeal(store.noteTargets, 'noteId')).toEqual([
        store.notes[0].id,
        'lead-note',
      ]);
    });
  });
});
