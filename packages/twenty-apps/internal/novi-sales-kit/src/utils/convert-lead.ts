import {
  createApplicationRecordClient,
  createRecordClient,
  type RecordClient,
} from './record-client';
import { buildStableUuid } from './stable-uuid';

const CONVERTED_STATUS = 'CONVERTED';
// Longer than the function may run, so an unfinished conversion this old has
// died and is not still working.
const RESUME_AFTER_MS = 2 * 60 * 1000;
const INCLUDING_DELETED = {
  or: [{ deletedAt: { is: 'NULL' } }, { deletedAt: { is: 'NOT_NULL' } }],
};

type LeadNode = {
  id: string;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  companyName?: string | null;
  email?: { primaryEmail?: string | null } | null;
  status?: string | null;
  updatedAt: string;
  ownerId?: string | null;
  opportunityId?: string | null;
};

type PersonNode = { id: string; companyId?: string | null };

type ConversionTarget = {
  objectNamePlural: string;
  mutationName: string;
  idScope: string;
  node: Record<string, unknown>;
};

const PERSON_TARGET: ConversionTarget = {
  objectNamePlural: 'people',
  mutationName: 'createPerson',
  idScope: 'lead-conversion-person',
  node: { companyId: true },
};
const COMPANY_TARGET: ConversionTarget = {
  objectNamePlural: 'companies',
  mutationName: 'createCompany',
  idScope: 'lead-conversion-company',
  node: {},
};
const OPPORTUNITY_TARGET: ConversionTarget = {
  objectNamePlural: 'opportunities',
  mutationName: 'createOpportunity',
  idScope: 'lead-conversion-opportunity',
  node: {},
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

export type LeadConversion = {
  personId: string;
  companyId: string | null;
  opportunityId: string;
};

const fetchLead = async (
  client: RecordClient,
  leadId: string,
): Promise<LeadNode | undefined> => {
  const result = await client.query({
    leads: {
      __args: { filter: { id: { eq: leadId } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          companyName: true,
          email: { primaryEmail: true },
          status: true,
          updatedAt: true,
          ownerId: true,
          opportunityId: true,
        },
      },
    },
  });

  return (result.leads as Connection<LeadNode>)?.edges?.[0]?.node;
};

const isConvertible = ({
  status,
  opportunityId,
  updatedAt,
}: LeadNode): boolean =>
  !opportunityId &&
  (status !== CONVERTED_STATUS ||
    Date.now() - new Date(updatedAt).getTime() > RESUME_AFTER_MS);

// Marking the lead first, and only if nobody else did, keeps a double click
// from converting it twice. A resumed lead keeps its status, so only updatedAt
// tells that someone else was faster.
const claimLead = async (
  client: RecordClient,
  lead: LeadNode,
): Promise<boolean> => {
  const result = await client.mutation({
    updateLeads: {
      __args: {
        filter: {
          and: [
            { id: { eq: lead.id } },
            { opportunityId: { is: 'NULL' } },
            { status: lead.status ? { eq: lead.status } : { is: 'NULL' } },
            { updatedAt: { eq: lead.updatedAt } },
          ],
        },
        data: { status: CONVERTED_STATUS },
      },
      id: true,
    },
  });

  return (
    ((result.updateLeads as { id: string }[] | undefined) ?? []).length > 0
  );
};

// A deleted record still occupies its id, so converting again after a deletion
// moves on to the next id instead of failing on the old one.
const findOrCreateRecord = async (
  client: RecordClient,
  { objectNamePlural, mutationName, idScope, node }: ConversionTarget,
  leadId: string,
  data: Record<string, unknown>,
): Promise<PersonNode> => {
  const applicationClient = createApplicationRecordClient();

  for (let attempt = 0; ; attempt++) {
    const id = buildStableUuid(idScope, leadId, String(attempt));
    const found = await applicationClient.query({
      [objectNamePlural]: {
        __args: {
          filter: { and: [{ id: { eq: id } }, INCLUDING_DELETED] },
          first: 1,
        },
        edges: { node: { id: true, deletedAt: true, ...node } },
      },
    });
    const existing = (
      found[objectNamePlural] as Connection<
        PersonNode & { deletedAt?: string | null }
      >
    )?.edges?.[0]?.node;

    if (existing?.deletedAt) {
      continue;
    }

    if (existing) {
      return existing;
    }

    const created = await client.mutation({
      [mutationName]: { __args: { data: { id, ...data } }, id: true },
    });

    if (!(created[mutationName] as { id?: string } | undefined)?.id) {
      throw new Error(`${mutationName} returned no record`);
    }

    return { id };
  }
};

const updateRecord = (
  client: RecordClient,
  mutationName: string,
  id: string,
  data: Record<string, unknown>,
): Promise<unknown> =>
  client.mutation({ [mutationName]: { __args: { id, data }, id: true } });

// Email addresses are unique across the workspace, so a person the member may
// not see still has to be found.
const findPersonByEmail = async (
  email: string,
): Promise<PersonNode | undefined> => {
  if (!email) {
    return undefined;
  }

  const result = await createApplicationRecordClient().query({
    people: {
      __args: {
        filter: {
          emails: {
            primaryEmail: { in: [...new Set([email, email.toLowerCase()])] },
          },
        },
        first: 1,
      },
      edges: { node: { id: true, companyId: true } },
    },
  });

  return (result.people as Connection<PersonNode>)?.edges?.[0]?.node;
};

const findOrCreatePerson = async (
  client: RecordClient,
  lead: LeadNode,
): Promise<PersonNode> => {
  const email = lead.email?.primaryEmail?.trim() ?? '';
  const existing = await findPersonByEmail(email);

  if (existing) {
    return existing;
  }

  const firstName = lead.firstName?.trim() ?? '';
  const lastName = lead.lastName?.trim() ?? '';

  return findOrCreateRecord(client, PERSON_TARGET, lead.id, {
    name:
      firstName || lastName
        ? { firstName, lastName }
        : { firstName: lead.name?.trim() ?? '', lastName: '' },
    ...(email ? { emails: { primaryEmail: email } } : {}),
  });
};

const resolveCompanyId = async (
  client: RecordClient,
  lead: LeadNode,
  person: PersonNode,
): Promise<string | null> => {
  const companyName = lead.companyName?.trim();

  if (person.companyId || !companyName) {
    return person.companyId ?? null;
  }

  const { id: companyId } = await findOrCreateRecord(
    client,
    COMPANY_TARGET,
    lead.id,
    { name: companyName },
  );

  // The person was found regardless of what the member may edit, so linking
  // the company must not depend on that either.
  await updateRecord(
    createApplicationRecordClient(),
    'updatePerson',
    person.id,
    { companyId },
  );

  return companyId;
};

const createConvertedRecords = async (
  client: RecordClient,
  lead: LeadNode,
): Promise<LeadConversion> => {
  const person = await findOrCreatePerson(client, lead);
  const companyId = await resolveCompanyId(client, lead, person);
  const { id: opportunityId } = await findOrCreateRecord(
    client,
    OPPORTUNITY_TARGET,
    lead.id,
    {
      name: lead.name,
      stage: 'NEW',
      companyId,
      pointOfContactId: person.id,
      ownerId: lead.ownerId ?? null,
    },
  );

  return { personId: person.id, companyId, opportunityId };
};

export const convertLead = async (leadId: string): Promise<LeadConversion> => {
  const client = createRecordClient();
  const lead = await fetchLead(client, leadId);

  if (!lead) {
    throw new Error('Lead nicht gefunden');
  }

  if (!isConvertible(lead) || !(await claimLead(client, lead))) {
    throw new Error('Der Lead ist bereits umgewandelt');
  }

  const conversion = await createConvertedRecords(client, lead).catch(
    async (error: unknown) => {
      await updateRecord(client, 'updateLead', lead.id, {
        status: lead.status ?? null,
      });

      throw error;
    },
  );

  await updateRecord(client, 'updateLead', lead.id, {
    opportunityId: conversion.opportunityId,
  });

  return conversion;
};
