import { buildEmailDocument } from './build-email-document';
import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';

type MemberNode = {
  id: string;
  userId?: string | null;
  userEmail?: string | null;
  name?: { firstName?: string | null; lastName?: string | null } | null;
};

type FollowerNode = {
  id: string;
  opportunityId?: string | null;
  memberId?: string | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const memberName = (member: MemberNode | undefined): string =>
  [member?.name?.firstName, member?.name?.lastName].filter(Boolean).join(' ');

// Returns whether the user follows the deal afterwards.
export const toggleDealFollow = async (
  client: RecordClient,
  opportunityId: string,
  userId: string | null,
): Promise<boolean> => {
  const members = await fetchAllPages<MemberNode>(
    client,
    'workspaceMembers',
    {},
    {
      id: true,
      userId: true,
      name: { firstName: true, lastName: true },
    },
  );
  const member = members.find((candidate) => candidate.userId === userId);

  if (!member) {
    throw new Error('No team member for the signed-in user');
  }

  const existing = await client.query({
    dealFollowers: {
      __args: {
        filter: {
          and: [
            { opportunityId: { eq: opportunityId } },
            { memberId: { eq: member.id } },
          ],
        },
        first: 10,
      },
      edges: { node: { id: true } },
    },
  });
  const existingIds = (
    (existing.dealFollowers as Connection<{ id: string }>)?.edges ?? []
  ).map(({ node }) => node.id);

  if (existingIds.length > 0) {
    for (const id of existingIds) {
      await client.mutation({
        deleteDealFollower: { __args: { id }, id: true },
      });
    }

    return false;
  }

  await client.mutation({
    createDealFollower: {
      __args: {
        data: {
          name: memberName(member) || null,
          opportunityId,
          memberId: member.id,
        },
      },
      id: true,
    },
  });

  return true;
};

type Diff = Record<string, { before?: unknown; after?: unknown } | undefined>;

export type FollowedChange = {
  opportunityId: string;
  happensAt: string;
  actorMemberId: string | null;
  diff: Diff;
};

export type FieldLabels = {
  fieldLabels: Record<string, string>;
  valueLabels: Record<string, Record<string, string>>;
};

export const DIGEST_FIELDS = [
  'stage',
  'dealStatus',
  'amount',
  'closeDate',
  'ownerId',
  'lostReason',
];

const DIGEST_FIELD_LABELS: Record<string, string> = {
  stage: 'Phase',
  dealStatus: 'Status',
  amount: 'Betrag',
  closeDate: 'Abschlussdatum',
  ownerId: 'Zuständig',
  lostReason: 'Verlustgrund',
};

const DEAL_STATUS_LABELS: Record<string, string> = {
  OPEN: 'Offen',
  WON: 'Gewonnen',
  LOST: 'Verloren',
};

const formatValue = (
  field: string,
  value: unknown,
  stageLabels: Record<string, string>,
  memberNames: Record<string, string>,
): string => {
  if (value === null || value === undefined || value === '') {
    return 'leer';
  }

  if (field === 'stage' && typeof value === 'string') {
    return stageLabels[value] ?? value;
  }

  if (field === 'dealStatus' && typeof value === 'string') {
    return DEAL_STATUS_LABELS[value] ?? value;
  }

  if (field === 'ownerId' && typeof value === 'string') {
    return memberNames[value] ?? 'jemand';
  }

  if (field === 'amount' && typeof value === 'object') {
    const amount = value as {
      amountMicros?: number | null;
      currencyCode?: string | null;
    };

    return amount.amountMicros === null || amount.amountMicros === undefined
      ? 'leer'
      : `${(amount.amountMicros / 1_000_000).toLocaleString('de-DE')} ${amount.currencyCode ?? ''}`.trim();
  }

  if (field === 'closeDate' && typeof value === 'string') {
    return new Date(value).toLocaleDateString('de-DE', {
      timeZone: 'Europe/Berlin',
    });
  }

  return String(value);
};

// One line per changed field, skipping changes the follower made themself.
export const buildFollowerDigestLines = ({
  changes,
  memberId,
  dealNames,
  stageLabels,
  memberNames,
}: {
  changes: FollowedChange[];
  memberId: string;
  dealNames: Record<string, string>;
  stageLabels: Record<string, string>;
  memberNames: Record<string, string>;
}): string[] =>
  [...changes]
    .filter((change) => change.actorMemberId !== memberId)
    .sort((a, b) => a.happensAt.localeCompare(b.happensAt))
    .flatMap((change) =>
      DIGEST_FIELDS.filter((field) => change.diff[field] !== undefined).map(
        (field) => {
          const entry = change.diff[field];

          return `- ${dealNames[change.opportunityId] ?? 'Deal'}: ${DIGEST_FIELD_LABELS[field]} ${formatValue(
            field,
            entry?.before,
            stageLabels,
            memberNames,
          )} → ${formatValue(field, entry?.after, stageLabels, memberNames)}`;
        },
      ),
    );

type TimelineNode = {
  happensAt: string;
  targetOpportunityId?: string | null;
  workspaceMemberId?: string | null;
  properties?: { diff?: Diff } | null;
};

export const sendFollowerDigests = async ({
  client,
  senderId,
  members,
  since,
  stageLabels,
}: {
  client: RecordClient;
  senderId: string;
  members: MemberNode[];
  since: Date;
  stageLabels: Record<string, string>;
}): Promise<number> => {
  const followers = await fetchAllPages<FollowerNode>(
    client,
    'dealFollowers',
    {},
    {
      id: true,
      opportunityId: true,
      memberId: true,
    },
  );

  if (followers.length === 0) {
    return 0;
  }

  const opportunityIds = [
    ...new Set(
      followers.flatMap((follower) =>
        follower.opportunityId ? [follower.opportunityId] : [],
      ),
    ),
  ];
  const timeline = await fetchAllPages<TimelineNode>(
    client,
    'timelineActivities',
    {
      and: [
        { targetOpportunityId: { in: opportunityIds } },
        { happensAt: { gte: since.toISOString() } },
      ],
    },
    {
      happensAt: true,
      targetOpportunityId: true,
      workspaceMemberId: true,
      properties: true,
    },
  );
  const deals = await fetchAllPages<{ id: string; name?: string | null }>(
    client,
    'opportunities',
    { id: { in: opportunityIds } },
    { id: true, name: true },
  );
  const dealNames = Object.fromEntries(
    deals.map((deal) => [deal.id, deal.name ?? 'Deal']),
  );
  const memberNames = Object.fromEntries(
    members.map((member) => [member.id, memberName(member)]),
  );
  const changes: FollowedChange[] = timeline.flatMap((node) =>
    node.targetOpportunityId && node.properties?.diff
      ? [
          {
            opportunityId: node.targetOpportunityId,
            happensAt: node.happensAt,
            actorMemberId: node.workspaceMemberId ?? null,
            diff: node.properties.diff,
          },
        ]
      : [],
  );
  let sent = 0;

  for (const member of members) {
    const followedIds = new Set(
      followers
        .filter((follower) => follower.memberId === member.id)
        .flatMap((follower) =>
          follower.opportunityId ? [follower.opportunityId] : [],
        ),
    );

    if (followedIds.size === 0 || !member.userEmail) {
      continue;
    }

    const lines = buildFollowerDigestLines({
      changes: changes.filter((change) =>
        followedIds.has(change.opportunityId),
      ),
      memberId: member.id,
      dealNames,
      stageLabels,
      memberNames,
    });

    if (lines.length === 0) {
      continue;
    }

    const subject = `Änderungen an Ihren gefolgten Deals: ${lines.length}`;
    const body = [
      member.name?.firstName
        ? `Guten Morgen ${member.name.firstName},`
        : 'Guten Morgen,',
      '',
      'an den Deals, denen Sie folgen, hat sich seit dem letzten Werktag etwas geändert:',
      '',
      ...lines,
      '',
      'Diese Übersicht kommt jeden Werktag aus Novi CRM. Folgen beenden Sie am Deal mit dem Befehl Folgen oder entfolgen.',
    ].join('\n');

    await client.mutation({
      createReminderEmail: {
        __args: {
          data: {
            name: subject,
            recipient: member.userEmail,
            subject,
            bodyDocument: buildEmailDocument(body),
            senderWorkspaceMemberId: senderId,
          },
        },
        id: true,
      },
    });
    sent++;
  }

  return sent;
};

// Monday mornings also cover the weekend.
export const digestSince = (now: Date): Date => {
  const days = now.getUTCDay() === 1 ? 3 : 1;

  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
};
