import {
  createApplicationRecordClient,
  type RecordClient,
} from './record-client';

export type RotationKind = 'LEAD' | 'DEAL';

export type RotationCandidate = {
  id: string;
  memberId?: string | null;
  lastLeadAssignedAt?: string | null;
  lastDealAssignedAt?: string | null;
  leadsAssigned?: number | null;
  dealsAssigned?: number | null;
  createdAt?: string | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const MAX_ROTATION_MEMBERS = 100;
const MAX_ASSIGNMENT_ATTEMPTS = 10;

const ROTATION_FIELDS = {
  LEAD: {
    filter: 'forLeads',
    lastAssignedAt: 'lastLeadAssignedAt',
    assignedCount: 'leadsAssigned',
  },
  DEAL: {
    filter: 'forDeals',
    lastAssignedAt: 'lastDealAssignedAt',
    assignedCount: 'dealsAssigned',
  },
} as const;

const toTime = (value: string | null | undefined): number =>
  value ? new Date(value).getTime() : Number.NEGATIVE_INFINITY;

// The member who has waited longest is next; never-assigned members come
// first, in the order they joined the rotation.
export const pickRotationCandidate = (
  candidates: RotationCandidate[],
  kind: RotationKind,
): RotationCandidate | undefined => {
  const lastAssignedAt = ROTATION_FIELDS[kind].lastAssignedAt;

  return candidates
    .filter((candidate) => Boolean(candidate.memberId))
    .sort(
      (first, second) =>
        toTime(first[lastAssignedAt]) - toTime(second[lastAssignedAt]) ||
        toTime(first.createdAt) - toTime(second.createdAt),
    )[0];
};

const buildRotationFilter = (kind: RotationKind) => ({
  and: [
    { isActive: { eq: true } },
    { [ROTATION_FIELDS[kind].filter]: { eq: true } },
    { memberId: { is: 'NOT_NULL' } },
  ],
});

export const isRotationActive = async (
  client: RecordClient,
  kind: RotationKind,
): Promise<boolean> => {
  const result = await client.query({
    rotationMembers: {
      __args: { filter: buildRotationFilter(kind), first: 1 },
      edges: { node: { id: true } },
    },
  });

  return (
    ((result.rotationMembers as Connection<{ id: string }>)?.edges ?? [])
      .length > 0
  );
};

const fetchRotationCandidates = async (
  client: RecordClient,
  kind: RotationKind,
): Promise<RotationCandidate[]> => {
  const result = await client.query({
    rotationMembers: {
      __args: {
        filter: buildRotationFilter(kind),
        first: MAX_ROTATION_MEMBERS,
      },
      edges: {
        node: {
          id: true,
          memberId: true,
          lastLeadAssignedAt: true,
          lastDealAssignedAt: true,
          leadsAssigned: true,
          dealsAssigned: true,
          createdAt: true,
        },
      },
    },
  });

  return (
    (result.rotationMembers as Connection<RotationCandidate>)?.edges ?? []
  ).map((edge) => edge.node);
};

// The counter only moves if it still has the value that was read, so of two
// records arriving together one takes the turn and the other picks again.
const takeTurn = async (
  candidate: RotationCandidate,
  kind: RotationKind,
  now: Date,
): Promise<boolean> => {
  const { assignedCount, lastAssignedAt } = ROTATION_FIELDS[kind];
  const count = candidate[assignedCount] ?? null;
  const result = await createApplicationRecordClient().mutation({
    updateRotationMembers: {
      __args: {
        filter: {
          and: [
            { id: { eq: candidate.id } },
            {
              [assignedCount]: count === null ? { is: 'NULL' } : { eq: count },
            },
          ],
        },
        data: {
          [lastAssignedAt]: now.toISOString(),
          [assignedCount]: (count ?? 0) + 1,
        },
      },
      id: true,
    },
  });

  return (
    ((result.updateRotationMembers as { id: string }[] | undefined) ?? [])
      .length > 0
  );
};

// Returns the workspace member who gets the record, or undefined when nobody
// is in the rotation.
export const assignNextOwner = async (
  client: RecordClient,
  kind: RotationKind,
  now: Date,
): Promise<string | undefined> => {
  let next: RotationCandidate | undefined;

  for (let attempt = 0; attempt < MAX_ASSIGNMENT_ATTEMPTS; attempt++) {
    next = pickRotationCandidate(
      await fetchRotationCandidates(client, kind),
      kind,
    );

    if (!next?.memberId || (await takeTurn(next, kind, now))) {
      return next?.memberId ?? undefined;
    }
  }

  // An uneven turn is better than a record without an owner.
  return next?.memberId ?? undefined;
};
