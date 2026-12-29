import { isWorkEmail } from 'twenty-sdk/email';
import { LEAD_SOURCE_OPTIONS } from '../objects/lead.object';
import { escapeMarkdown } from '../web-form/create-web-form-lead';
import { fetchAllPages } from './next-activity';
import {
  createApplicationRecordClient,
  createRecordClient,
  type RecordClient,
} from './record-client';
import { buildStableUuid } from './stable-uuid';

const CONVERTED_STATUS = 'CONVERTED';
const DONE_TASK_STATUS = 'DONE';
// Longer than the function may run, so an unfinished conversion this old has
// died and is not still working.
const RESUME_AFTER_MS = 2 * 60 * 1000;
const INCLUDING_DELETED = {
  or: [{ deletedAt: { is: 'NULL' } }, { deletedAt: { is: 'NOT_NULL' } }],
};

type Phones = {
  primaryPhoneNumber?: string | null;
  primaryPhoneCountryCode?: string | null;
  primaryPhoneCallingCode?: string | null;
  additionalPhones?: unknown[] | null;
};

const PHONES_SELECTION = {
  primaryPhoneNumber: true,
  primaryPhoneCountryCode: true,
  primaryPhoneCallingCode: true,
  additionalPhones: true,
};

type LeadNode = {
  id: string;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  companyName?: string | null;
  email?: { primaryEmail?: string | null } | null;
  phone?: Phones | null;
  source?: string | null;
  message?: string | null;
  status?: string | null;
  updatedAt: string;
  ownerId?: string | null;
  opportunityId?: string | null;
};

type PersonNode = {
  id: string;
  companyId?: string | null;
  phones?: Phones | null;
};

type CompanyNode = {
  id: string;
  name?: string | null;
  domainName?: { primaryLinkUrl?: string | null } | null;
};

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
const NOTE_TARGET: ConversionTarget = {
  objectNamePlural: 'notes',
  mutationName: 'createNote',
  idScope: 'lead-conversion-note',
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
          phone: PHONES_SELECTION,
          source: true,
          message: true,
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
      edges: {
        node: { id: true, companyId: true, phones: PHONES_SELECTION },
      },
    },
  });

  return (result.people as Connection<PersonNode>)?.edges?.[0]?.node;
};

// Empty parts are left out: the server derives them from the number.
const toPrimaryPhone = (
  phones: Phones | null | undefined,
): Phones | undefined => {
  const primaryPhoneNumber = phones?.primaryPhoneNumber?.trim();

  return primaryPhoneNumber
    ? {
        primaryPhoneNumber,
        ...(phones?.primaryPhoneCountryCode
          ? { primaryPhoneCountryCode: phones.primaryPhoneCountryCode }
          : {}),
        ...(phones?.primaryPhoneCallingCode
          ? { primaryPhoneCallingCode: phones.primaryPhoneCallingCode }
          : {}),
      }
    : undefined;
};

const findOrCreatePerson = async (
  client: RecordClient,
  lead: LeadNode,
): Promise<PersonNode> => {
  const email = lead.email?.primaryEmail?.trim() ?? '';
  const phone = toPrimaryPhone(lead.phone);
  const existing = await findPersonByEmail(email);

  if (existing) {
    if (phone && !toPrimaryPhone(existing.phones)) {
      await updateRecord(
        createApplicationRecordClient(),
        'updatePerson',
        existing.id,
        { phones: phone },
      );
    }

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
    ...(phone
      ? {
          phones: {
            ...phone,
            ...(lead.phone?.additionalPhones?.length
              ? { additionalPhones: lead.phone.additionalPhones }
              : {}),
          },
        }
      : {}),
  });
};

const escapeLikePattern = (value: string): string =>
  value.replace(/[\\%_]/g, '\\$&');

const normalizeText = (value: string | null | undefined): string =>
  (value ?? '').trim().toLowerCase();

const normalizeDomain = (url: string | null | undefined): string =>
  normalizeText(url)
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[/?#:].*$/, '');

// The pattern only narrows the search, the exact comparison happens here.
const findUniqueCompanyId = async (
  filter: Record<string, unknown>,
  isMatch: (company: CompanyNode) => boolean,
): Promise<string | undefined> => {
  const companies = await fetchAllPages<CompanyNode>(
    createApplicationRecordClient(),
    'companies',
    filter,
    { id: true, name: true, domainName: { primaryLinkUrl: true } },
  );
  const matching = companies.filter(isMatch);

  return matching.length === 1 ? matching[0].id : undefined;
};

// Searched as the application: a company the member may not see would
// otherwise be created a second time.
const findExistingCompanyId = async (
  companyName: string,
  email: string,
): Promise<string | undefined> => {
  const domain = isWorkEmail(email)
    ? normalizeDomain(email.slice(email.lastIndexOf('@') + 1))
    : '';
  const companyIdByDomain = domain
    ? await findUniqueCompanyId(
        {
          domainName: {
            primaryLinkUrl: { ilike: `%${escapeLikePattern(domain)}%` },
          },
        },
        (company) =>
          normalizeDomain(company.domainName?.primaryLinkUrl) === domain,
      )
    : undefined;

  return (
    companyIdByDomain ??
    findUniqueCompanyId(
      { name: { ilike: escapeLikePattern(companyName) } },
      (company) => normalizeText(company.name) === normalizeText(companyName),
    )
  );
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

  const companyId =
    (await findExistingCompanyId(
      companyName,
      normalizeText(lead.email?.primaryEmail),
    )) ??
    (
      await findOrCreateRecord(client, COMPANY_TARGET, lead.id, {
        name: companyName,
      })
    ).id;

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

type ActivityTargetNode = {
  taskId?: string | null;
  noteId?: string | null;
  task?: { status?: string | null } | null;
  note?: { id?: string | null } | null;
};

const linkToOpportunity = async (
  client: RecordClient,
  activity: 'task' | 'note',
  activityIds: string[],
  opportunityId: string,
): Promise<void> => {
  if (activityIds.length === 0) {
    return;
  }

  const idField = `${activity}Id` as const;
  const linkedTargets = await fetchAllPages<ActivityTargetNode>(
    client,
    `${activity}Targets`,
    { targetOpportunityId: { eq: opportunityId } },
    { [idField]: true },
    { throwOnTruncate: true },
  );
  const linkedIds = new Set(linkedTargets.map((target) => target[idField]));
  const mutationName =
    activity === 'task' ? 'createTaskTarget' : 'createNoteTarget';

  for (const activityId of new Set(activityIds)) {
    if (!linkedIds.has(activityId)) {
      await client.mutation({
        [mutationName]: {
          __args: {
            data: { [idField]: activityId, targetOpportunityId: opportunityId },
          },
          id: true,
        },
      });
    }
  }
};

// The links to the lead stay, so its own history remains complete.
const linkLeadActivities = async (
  client: RecordClient,
  leadId: string,
  opportunityId: string,
): Promise<void> => {
  const filter = { targetLeadId: { eq: leadId } };
  const taskTargets = await fetchAllPages<ActivityTargetNode>(
    client,
    'taskTargets',
    filter,
    { taskId: true, task: { status: true } },
    { throwOnTruncate: true },
  );
  const noteTargets = await fetchAllPages<ActivityTargetNode>(
    client,
    'noteTargets',
    filter,
    { noteId: true, note: { id: true } },
    { throwOnTruncate: true },
  );

  await linkToOpportunity(
    client,
    'task',
    taskTargets.flatMap(({ taskId, task }) =>
      taskId && task && task.status !== DONE_TASK_STATUS ? [taskId] : [],
    ),
    opportunityId,
  );
  await linkToOpportunity(
    client,
    'note',
    noteTargets.flatMap(({ noteId, note }) => (noteId && note ? [noteId] : [])),
    opportunityId,
  );
};

// The message comes from a public form, so its markdown is escaped.
const buildLeadNoteBody = ({ source, message }: LeadNode): string => {
  const sourceLabel =
    LEAD_SOURCE_OPTIONS.find((option) => option.value === source)?.label ??
    source;
  const messageLines = (message?.trim() ?? '')
    .split(/\r?\n/)
    .map((line) => escapeMarkdown(line))
    .join('  \n');

  return [
    sourceLabel ? `**Quelle:** ${escapeMarkdown(sourceLabel)}` : '',
    messageLines,
  ]
    .filter(Boolean)
    .join('\n\n');
};

const copyLeadDetailsToNote = async (
  client: RecordClient,
  lead: LeadNode,
  opportunityId: string,
): Promise<void> => {
  const markdown = buildLeadNoteBody(lead);

  if (!markdown) {
    return;
  }

  const { id: noteId } = await findOrCreateRecord(
    client,
    NOTE_TARGET,
    lead.id,
    {
      title: `Aus Lead: ${lead.name?.trim() || 'Ohne Namen'}`,
      bodyV2: { markdown },
    },
  );

  await linkToOpportunity(client, 'note', [noteId], opportunityId);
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

  await copyLeadDetailsToNote(client, lead, opportunityId);
  await linkLeadActivities(client, lead.id, opportunityId);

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
