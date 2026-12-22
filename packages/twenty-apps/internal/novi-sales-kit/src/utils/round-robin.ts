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

// Returns the workspace member who gets the record, or undefined when nobody
// is in the rotation.
export const assignNextOwner = async (
  client: RecordClient,
  kind: RotationKind,
  now: Date,
): Promise<string | undefined> => {
  const fields = ROTATION_FIELDS[kind];
  const result = await client.query({
    rotationMembers: {
      __args: {
        filter: {
          and: [
            { isActive: { eq: true } },
            { [fields.filter]: { eq: true } },
            { memberId: { is: 'NOT_NULL' } },
          ],
        },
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
  const candidates = (
    (result.rotationMembers as Connection<RotationCandidate>)?.edges ?? []
  ).map((edge) => edge.node);
  const next = pickRotationCandidate(candidates, kind);

  if (!next?.memberId) {
    return undefined;
  }

  await createApplicationRecordClient().mutation({
    updateRotationMember: {
      __args: {
        id: next.id,
        data: {
          [fields.lastAssignedAt]: now.toISOString(),
          [fields.assignedCount]: (next[fields.assignedCount] ?? 0) + 1,
        },
      },
      id: true,
    },
  });

  return next.memberId;
};
