import { getZonedParts, zonedTimeToUtc } from '../booking/zoned-time';
import { createMetadataClient } from './metadata-client';
import { fetchAllPages, fetchAllPagesWithMeta } from './next-activity';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import { type RecordClient } from './record-client';
import {
  loadOpportunityFields,
  matchesStage,
  type StageOption,
} from './stage-requirements';
import { TASK_REMINDER_TIME_ZONE } from './task-reminder-settings';

export const DEFAULT_STALE_AFTER_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;
const DEAL_CHUNK_SIZE = 25;
const ALL_STAGES_KEYS = new Set(['alle', 'all', '*']);

export type StaleRule = { stage: string; staleAfterDays: number };

// A rule for the stage itself beats a rule for every stage.
export const staleAfterDaysForStage = (
  rules: StaleRule[],
  stage: string | null | undefined,
  stageOptions: StageOption[],
): number => {
  const matching = rules.filter((rule) =>
    matchesStage(rule.stage, stage, stageOptions),
  );
  const specific = matching.find(
    (rule) => !ALL_STAGES_KEYS.has(rule.stage.trim().toLowerCase()),
  );

  return (specific ?? matching[0])?.staleAfterDays ?? DEFAULT_STALE_AFTER_DAYS;
};

export const isDealStale = (
  lastActivityAt: string,
  staleAfterDays: number,
  now: Date,
): boolean =>
  now.getTime() - new Date(lastActivityAt).getTime() >= staleAfterDays * DAY_MS;

// The end of the day, so the new task counts as planned and not as overdue.
const getEndOfToday = (now: Date): Date =>
  zonedTimeToUtc(
    { ...getZonedParts(now, TASK_REMINDER_TIME_ZONE), hour: 23, minute: 59 },
    TASK_REMINDER_TIME_ZONE,
  );

type DealNode = {
  id: string;
  name: string | null;
  stage: string | null;
  ownerId: string | null;
  pointOfContactId: string | null;
  createdAt: string;
  stageChangedAt: string | null;
};

type StaleCandidate = { deal: DealNode; staleAfterDays: number };

type ActivityTargetNode = {
  targetOpportunityId: string | null;
  task?: { updatedAt?: string | null } | null;
  note?: { updatedAt?: string | null } | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const loadStaleRules = async (client: RecordClient): Promise<StaleRule[]> => {
  const result = await client.query({
    stageRequirements: {
      __args: { filter: { isActive: { eq: true } }, first: 200 },
      edges: { node: { stage: true, staleAfterDays: true } },
    },
  });

  return (
    (
      result.stageRequirements as Connection<{
        stage?: string | null;
        staleAfterDays?: number | null;
      }>
    )?.edges ?? []
  ).flatMap(({ node }) =>
    node.stage &&
    typeof node.staleAfterDays === 'number' &&
    node.staleAfterDays > 0
      ? [{ stage: node.stage, staleAfterDays: node.staleAfterDays }]
      : [],
  );
};

// Returns undefined when not everything could be read: a missing activity
// would make an active deal look stale.
const fetchActivityDatesByDealId = async (
  client: RecordClient,
  deals: DealNode[],
  since: Date,
): Promise<Map<string, string[]> | undefined> => {
  const isRecent = { gte: since.toISOString() };
  const dealIds = deals.map((deal) => deal.id);
  const personIds = [
    ...new Set(
      deals.flatMap((deal) =>
        deal.pointOfContactId ? [deal.pointOfContactId] : [],
      ),
    ),
  ];
  const taskTargets = await fetchAllPagesWithMeta<ActivityTargetNode>(
    client,
    'taskTargets',
    {
      and: [
        { targetOpportunityId: { in: dealIds } },
        { task: { updatedAt: isRecent } },
      ],
    },
    { targetOpportunityId: true, task: { updatedAt: true } },
  );
  const noteTargets = await fetchAllPagesWithMeta<ActivityTargetNode>(
    client,
    'noteTargets',
    {
      and: [
        { targetOpportunityId: { in: dealIds } },
        { note: { updatedAt: isRecent } },
      ],
    },
    { targetOpportunityId: true, note: { updatedAt: true } },
  );
  const participants =
    personIds.length > 0
      ? await fetchAllPagesWithMeta<{
          personId: string | null;
          message?: { receivedAt?: string | null } | null;
        }>(
          client,
          'messageParticipants',
          {
            and: [
              { personId: { in: personIds } },
              { message: { receivedAt: isRecent } },
            ],
          },
          { personId: true, message: { receivedAt: true } },
        )
      : { items: [], truncated: false };
  const threadTargets = await fetchAllPagesWithMeta<{
    messageThreadId: string | null;
    targetOpportunityId: string | null;
  }>(
    client,
    'messageThreadTargets',
    { targetOpportunityId: { in: dealIds } },
    { messageThreadId: true, targetOpportunityId: true },
  );
  const threadIds = [
    ...new Set(
      threadTargets.items.flatMap(({ messageThreadId }) =>
        messageThreadId ? [messageThreadId] : [],
      ),
    ),
  ];
  const threadMessages =
    threadIds.length > 0
      ? await fetchAllPagesWithMeta<{
          messageThreadId: string | null;
          receivedAt: string | null;
        }>(
          client,
          'messages',
          {
            and: [
              { messageThreadId: { in: threadIds } },
              { receivedAt: isRecent },
            ],
          },
          { messageThreadId: true, receivedAt: true },
        )
      : { items: [], truncated: false };

  if (
    [
      taskTargets,
      noteTargets,
      participants,
      threadTargets,
      threadMessages,
    ].some(({ truncated }) => truncated)
  ) {
    return undefined;
  }

  return new Map(
    deals.map((deal) => {
      const linkedThreadIds = new Set(
        threadTargets.items
          .filter((target) => target.targetOpportunityId === deal.id)
          .map((target) => target.messageThreadId),
      );
      const dates = [
        ...taskTargets.items
          .filter((target) => target.targetOpportunityId === deal.id)
          .map((target) => target.task?.updatedAt),
        ...noteTargets.items
          .filter((target) => target.targetOpportunityId === deal.id)
          .map((target) => target.note?.updatedAt),
        ...participants.items
          .filter(
            (participant) =>
              participant.personId !== null &&
              participant.personId === deal.pointOfContactId,
          )
          .map((participant) => participant.message?.receivedAt),
        ...threadMessages.items
          .filter((message) => linkedThreadIds.has(message.messageThreadId))
          .map((message) => message.receivedAt),
      ];

      return [deal.id, dates.flatMap((date) => (date ? [date] : []))];
    }),
  );
};

const findStaleDeals = async (
  client: RecordClient,
  candidates: StaleCandidate[],
  now: Date,
): Promise<DealNode[]> => {
  const staleDeals: DealNode[] = [];

  for (let start = 0; start < candidates.length; start += DEAL_CHUNK_SIZE) {
    const chunk = candidates.slice(start, start + DEAL_CHUNK_SIZE);
    const longestStaleAfterDays = Math.max(
      ...chunk.map(({ staleAfterDays }) => staleAfterDays),
    );
    const datesByDealId = await fetchActivityDatesByDealId(
      client,
      chunk.map(({ deal }) => deal),
      new Date(now.getTime() - longestStaleAfterDays * DAY_MS),
    );

    if (!datesByDealId) {
      continue;
    }

    for (const { deal, staleAfterDays } of chunk) {
      const dates = datesByDealId.get(deal.id) ?? [];

      if (dates.every((date) => isDealStale(date, staleAfterDays, now))) {
        staleDeals.push(deal);
      }
    }
  }

  return staleDeals;
};

export const flagStaleDeals = async (
  client: RecordClient,
  now: Date,
): Promise<number> => {
  const rules = await loadStaleRules(client);
  const { stageOptions } =
    rules.length > 0
      ? await loadOpportunityFields(createMetadataClient())
      : { stageOptions: [] };
  const deals = await fetchAllPages<DealNode>(
    client,
    'opportunities',
    {
      and: [
        { dealStatus: { eq: DEAL_STATUS.OPEN } },
        { stage: { neq: WON_STAGE } },
        { needsFollowUp: { eq: false } },
      ],
    },
    {
      id: true,
      name: true,
      stage: true,
      ownerId: true,
      pointOfContactId: true,
      createdAt: true,
      stageChangedAt: true,
    },
  );
  // Not the deal's updatedAt: scoring and the other jobs write to it as well.
  const candidates = deals
    .map((deal) => ({
      deal,
      staleAfterDays: staleAfterDaysForStage(rules, deal.stage, stageOptions),
    }))
    .filter(({ deal, staleAfterDays }) =>
      isDealStale(deal.stageChangedAt ?? deal.createdAt, staleAfterDays, now),
    );
  let flagged = 0;

  for (const deal of await findStaleDeals(client, candidates, now)) {
    const task = await client.mutation({
      createTask: {
        __args: {
          data: {
            title: `Nachfassen: ${deal.name ?? 'Deal'}`,
            status: 'TODO',
            dueAt: getEndOfToday(now).toISOString(),
            assigneeId: deal.ownerId,
          },
        },
        id: true,
      },
    });
    const taskId = (task.createTask as { id?: string } | undefined)?.id;

    if (taskId) {
      await client.mutation({
        createTaskTarget: {
          __args: { data: { taskId, targetOpportunityId: deal.id } },
          id: true,
        },
      });
    }

    await client.mutation({
      updateOpportunity: {
        __args: { id: deal.id, data: { needsFollowUp: true } },
        id: true,
      },
    });
    flagged++;
  }

  return flagged;
};
