import { createMetadataClient } from './metadata-client';
import { fetchAllPages } from './next-activity';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import { type RecordClient } from './record-client';
import {
  loadOpportunityFields,
  matchesStage,
  type StageOption,
} from './stage-requirements';

export const DEFAULT_STALE_AFTER_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;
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
  updatedAt: string,
  staleAfterDays: number,
  now: Date,
): boolean =>
  now.getTime() - new Date(updatedAt).getTime() >= staleAfterDays * DAY_MS;

type DealNode = {
  id: string;
  name: string | null;
  stage: string | null;
  ownerId: string | null;
  updatedAt: string;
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
    { id: true, name: true, stage: true, ownerId: true, updatedAt: true },
  );
  let flagged = 0;

  for (const deal of deals) {
    if (
      !isDealStale(
        deal.updatedAt,
        staleAfterDaysForStage(rules, deal.stage, stageOptions),
        now,
      )
    ) {
      continue;
    }

    const task = await client.mutation({
      createTask: {
        __args: {
          data: {
            title: `Nachfassen: ${deal.name ?? 'Deal'}`,
            status: 'TODO',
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
