import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { fetchAllPages } from './next-activity';
import { createRecordClient, type RecordClient } from './record-client';

export const STALE_LEAD_DAYS_VARIABLE = 'STALE_LEAD_DAYS';

const OPEN_LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED'];
const DAY_MS = 24 * 60 * 60 * 1000;
const LEAD_CHUNK_SIZE = 100;

export const parseStaleLeadDays = (value: string | undefined): number => {
  const days = Number.parseInt(value ?? '', 10);

  return Number.isFinite(days) && days > 0 ? days : 0;
};

const latest = (dates: (string | null | undefined)[]): string | null =>
  dates.reduce<string | null>(
    (newest, date) => (date && (!newest || date > newest) ? date : newest),
    null,
  );

export type LeadActivity = {
  id: string;
  createdAt: string;
  status: string | null;
  lastActivityAt: string | null;
  staleSince: string | null;
};

// Returns the fields to write, or undefined when nothing changes.
export const computeLeadStaleness = (
  lead: LeadActivity,
  linkedActivityDates: string[],
  staleAfterDays: number,
  now: Date,
): { lastActivityAt: string | null; staleSince: string | null } | undefined => {
  const lastActivityAt = latest([
    lead.createdAt,
    lead.lastActivityAt,
    ...linkedActivityDates,
  ]);
  const isOpen = OPEN_LEAD_STATUSES.includes(lead.status ?? '');
  const isStale =
    isOpen &&
    staleAfterDays > 0 &&
    lastActivityAt !== null &&
    now.getTime() - new Date(lastActivityAt).getTime() >=
      staleAfterDays * DAY_MS;
  const staleSince = isStale ? (lead.staleSince ?? now.toISOString()) : null;

  if (
    lastActivityAt === lead.lastActivityAt &&
    (staleSince || null) === (lead.staleSince || null)
  ) {
    return undefined;
  }

  return { lastActivityAt, staleSince };
};

type TargetNode = {
  targetLeadId: string | null;
  task?: { updatedAt?: string | null } | null;
  note?: { updatedAt?: string | null } | null;
};

const fetchLinkedActivityDates = async (
  client: RecordClient,
  leadIds: string[],
): Promise<Map<string, string[]>> => {
  const datesByLead = new Map<string, string[]>();

  for (let start = 0; start < leadIds.length; start += LEAD_CHUNK_SIZE) {
    const filter = {
      targetLeadId: { in: leadIds.slice(start, start + LEAD_CHUNK_SIZE) },
    };
    const targets = [
      ...(await fetchAllPages<TargetNode>(client, 'taskTargets', filter, {
        targetLeadId: true,
        task: { updatedAt: true },
      })),
      ...(await fetchAllPages<TargetNode>(client, 'noteTargets', filter, {
        targetLeadId: true,
        note: { updatedAt: true },
      })),
    ];

    for (const target of targets) {
      const date = target.task?.updatedAt ?? target.note?.updatedAt;

      if (target.targetLeadId && date) {
        datesByLead.set(target.targetLeadId, [
          ...(datesByLead.get(target.targetLeadId) ?? []),
          date,
        ]);
      }
    }
  }

  return datesByLead;
};

export const refreshStaleLeads = async (
  client: RecordClient,
  staleAfterDays: number,
  now: Date,
): Promise<number> => {
  const leads = await fetchAllPages<LeadActivity>(
    client,
    'leads',
    {
      or: [
        { status: { in: OPEN_LEAD_STATUSES } },
        { staleSince: { is: 'NOT_NULL' } },
      ],
    },
    {
      id: true,
      createdAt: true,
      status: true,
      lastActivityAt: true,
      staleSince: true,
    },
  );
  const datesByLead = await fetchLinkedActivityDates(
    client,
    leads.map((lead) => lead.id),
  );
  let changed = 0;

  for (const lead of leads) {
    const update = computeLeadStaleness(
      lead,
      datesByLead.get(lead.id) ?? [],
      staleAfterDays,
      now,
    );

    if (!update) {
      continue;
    }

    await client.mutation({
      updateLead: { __args: { id: lead.id, data: update }, id: true },
    });
    changed++;
  }

  return changed;
};

type LeadEventRecord = { id?: string | null; status?: string | null };

// A status change is activity too; the lead's updatedAt is not, because
// scoring and this check write to the lead as well.
export const markLeadStatusActivity = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<LeadEventRecord>>,
): Promise<void> => {
  const client = createRecordClient();
  const now = new Date().toISOString();

  for (const event of batch.events) {
    const before =
      'before' in event.properties ? event.properties.before : undefined;
    const after =
      'after' in event.properties ? event.properties.after : undefined;

    if (!after?.id || before?.status === after.status) {
      continue;
    }

    await client.mutation({
      updateLead: {
        __args: {
          id: after.id,
          data: { lastActivityAt: now, staleSince: null },
        },
        id: true,
      },
    });
  }
};
