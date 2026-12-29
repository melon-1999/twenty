import { QUOTE_STATUS } from '../objects/quote.object';
import {
  type CurrentDealState,
  fetchCurrentDealState,
  updateDealIfUnchanged,
} from './enforce-stage-requirements';
import { isUuid } from './is-uuid';
import { fetchAllPages } from './next-activity';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import { isPipelineStage } from './pipeline-stages';
import { type QuoteSnapshot } from './quote-input';
import { getQuoteNumber } from './quote-number';
import {
  createApplicationRecordClient,
  type RecordClient,
} from './record-client';
import { fetchTasksOfDeal, hasOpenTaskTitled } from './sales-automations';
import { buildStableUuid } from './stable-uuid';

const PROPOSAL_STAGE = 'PROPOSAL';
const STAGES_BEFORE_PROPOSAL = new Set(['NEW', 'SCREENING', 'MEETING']);
const FOLLOW_UP_AFTER_DAYS = 5;
const FOLLOW_UP_TITLE = 'Angebot nachfassen';
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const MAX_UPDATE_ATTEMPTS = 3;

type SentQuote = {
  id: string;
  name?: string | null;
  status?: string | null;
  validUntil?: string | null;
  previousQuoteId?: string | null;
  opportunity?: { id: string; name?: string | null } | null;
};

const SYNCED_STATUSES: string[] = [
  QUOTE_STATUS.SENT,
  QUOTE_STATUS.ACCEPTED,
  QUOTE_STATUS.DECLINED,
  QUOTE_STATUS.REPLACED,
];

type DealChange = Record<string, string>;

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const INCLUDING_DELETED = {
  or: [{ deletedAt: { is: 'NULL' } }, { deletedAt: { is: 'NOT_NULL' } }],
};

export const hasQuoteStatusChanged = (
  before: QuoteSnapshot | undefined,
  after: QuoteSnapshot,
): boolean => before !== undefined && before.status !== after.status;

const isOpenDeal = (deal: Pick<CurrentDealState, 'dealStatus'>): boolean =>
  (deal.dealStatus ?? DEAL_STATUS.OPEN) === DEAL_STATUS.OPEN;

export const computeDealChangeForSentQuote = (
  deal: Pick<CurrentDealState, 'stage' | 'dealStatus'>,
): DealChange | undefined =>
  isOpenDeal(deal) && STAGES_BEFORE_PROPOSAL.has(deal.stage ?? '')
    ? { stage: PROPOSAL_STAGE }
    : undefined;

// A pipeline of its own has no won stage, there the status alone decides.
export const computeDealChangeForAcceptedQuote = (
  deal: Pick<CurrentDealState, 'stage' | 'dealStatus'>,
): DealChange | undefined => {
  const change: DealChange = {
    ...(deal.dealStatus === DEAL_STATUS.WON
      ? {}
      : { dealStatus: DEAL_STATUS.WON }),
    ...(isPipelineStage(deal.stage) || deal.stage === WON_STAGE
      ? {}
      : { stage: WON_STAGE }),
  };

  return Object.keys(change).length > 0 ? change : undefined;
};

// After a few days, but always while the customer can still accept.
export const computeFollowUpDueAt = (
  validUntil: string | null | undefined,
  now: Date,
): string => {
  const usualTime = now.getTime() + FOLLOW_UP_AFTER_DAYS * DAY_IN_MS;
  const dayBeforeExpiry = validUntil
    ? new Date(`${validUntil.slice(0, 10)}T08:00:00Z`).getTime() - DAY_IN_MS
    : usualTime;

  return new Date(
    Math.max(now.getTime(), Math.min(usualTime, dayBeforeExpiry)),
  ).toISOString();
};

const fetchQuote = async (
  client: RecordClient,
  quoteId: string,
): Promise<SentQuote | undefined> => {
  const result = await client.query({
    quotes: {
      __args: { filter: { id: { eq: quoteId } }, first: 1 },
      edges: {
        node: {
          id: true,
          name: true,
          status: true,
          validUntil: true,
          previousQuoteId: true,
          opportunity: { id: true, name: true },
        },
      },
    },
  });

  return (result.quotes as Connection<SentQuote>)?.edges?.[0]?.node;
};

const changeDeal = async (
  client: RecordClient,
  opportunityId: string,
  computeChange: (deal: CurrentDealState) => DealChange | undefined,
): Promise<void> => {
  for (let attempt = 0; attempt < MAX_UPDATE_ATTEMPTS; attempt++) {
    const deal = await fetchCurrentDealState(client, opportunityId);
    const change = deal && computeChange(deal);

    if (
      !change ||
      (await updateDealIfUnchanged(
        client,
        deal.id,
        { stage: deal.stage, dealStatus: deal.dealStatus },
        change,
      ))
    ) {
      return;
    }
  }

  throw new Error(`Deal ${opportunityId} kept changing and was not updated`);
};

const hasRecord = async (
  client: RecordClient,
  objectNamePlural: string,
  id: string,
): Promise<boolean> =>
  (
    await fetchAllPages(
      client,
      objectNamePlural,
      { and: [{ id: { eq: id } }, INCLUDING_DELETED] },
      { id: true },
    )
  ).length > 0;

const buildFollowUpTaskId = (quoteId: string): string =>
  buildStableUuid('quote-follow-up', quoteId);

// Matches nothing when there is no task or it was done or deleted already.
const deleteOpenFollowUpTask = async (
  client: RecordClient,
  quoteId: string,
): Promise<void> => {
  await client.mutation({
    deleteTasks: {
      __args: {
        filter: {
          and: [
            { id: { eq: buildFollowUpTaskId(quoteId) } },
            { status: { neq: 'DONE' } },
          ],
        },
      },
      id: true,
    },
  });
};

const replacePreviousQuote = async (
  client: RecordClient,
  previousQuoteId: string,
): Promise<void> => {
  await client.mutation({
    updateQuotes: {
      __args: {
        filter: {
          and: [
            { id: { eq: previousQuoteId } },
            { status: { eq: QUOTE_STATUS.SENT } },
          ],
        },
        data: { status: QUOTE_STATUS.REPLACED },
      },
      id: true,
    },
  });
  await deleteOpenFollowUpTask(client, previousQuoteId);
};

// The ids follow from the quote, so sending it again or a repeated event does
// not add a second task, also when the first one was done or deleted.
const ensureFollowUpTask = async (
  client: RecordClient,
  quote: SentQuote,
  opportunity: { id: string; name?: string | null },
  assigneeId: string | null,
  now: Date,
): Promise<void> => {
  if (
    hasOpenTaskTitled(
      await fetchTasksOfDeal(client, opportunity.id),
      FOLLOW_UP_TITLE,
    )
  ) {
    return;
  }

  const taskId = buildFollowUpTaskId(quote.id);
  const taskTargetId = buildStableUuid('quote-follow-up-target', taskId);

  if (!(await hasRecord(client, 'tasks', taskId))) {
    const subject = [getQuoteNumber(quote) ?? quote.name, opportunity.name]
      .filter(Boolean)
      .join(', ');

    await client.mutation({
      createTask: {
        __args: {
          data: {
            id: taskId,
            title: subject ? `${FOLLOW_UP_TITLE}: ${subject}` : FOLLOW_UP_TITLE,
            status: 'TODO',
            activityType: 'CALL',
            dueAt: computeFollowUpDueAt(quote.validUntil, now),
            assigneeId,
          },
        },
        id: true,
      },
    });
  }

  if (!(await hasRecord(client, 'taskTargets', taskTargetId))) {
    await client.mutation({
      createTaskTarget: {
        __args: {
          data: {
            id: taskTargetId,
            taskId,
            targetOpportunityId: opportunity.id,
          },
        },
        id: true,
      },
    });
  }
};

export const syncQuoteStatus = async (
  {
    recordId,
    workspaceMemberId,
    after,
  }: {
    recordId: string;
    workspaceMemberId?: string | null;
    after: QuoteSnapshot;
  },
  now: Date = new Date(),
): Promise<void> => {
  if (!after.status || !SYNCED_STATUSES.includes(after.status)) {
    return;
  }

  const client = createApplicationRecordClient();
  const quote = await fetchQuote(client, recordId);

  // A status set by mistake may already be corrected.
  if (!quote || quote.status !== after.status) {
    return;
  }

  const { opportunity, previousQuoteId } = quote;

  if (quote.status !== QUOTE_STATUS.SENT) {
    await deleteOpenFollowUpTask(client, quote.id);

    if (quote.status === QUOTE_STATUS.ACCEPTED && opportunity) {
      await changeDeal(
        client,
        opportunity.id,
        computeDealChangeForAcceptedQuote,
      );
    }

    return;
  }

  if (previousQuoteId && isUuid(previousQuoteId)) {
    await replacePreviousQuote(client, previousQuoteId);
  }

  if (!opportunity) {
    return;
  }

  const deal = await fetchCurrentDealState(client, opportunity.id);

  // Before the stage: the automation of the new stage then finds the task and
  // does not add a second one.
  if (deal && isOpenDeal(deal)) {
    await ensureFollowUpTask(
      client,
      quote,
      opportunity,
      deal.ownerId ?? workspaceMemberId ?? null,
      now,
    );
  }

  await changeDeal(client, opportunity.id, computeDealChangeForSentQuote);
};
