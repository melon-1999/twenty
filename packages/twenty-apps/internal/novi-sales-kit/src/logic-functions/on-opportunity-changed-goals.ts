import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { isSameMoney } from '../utils/is-same-money';
import { type Money } from '../utils/money';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { createApplicationRecordClient } from '../utils/record-client';
import {
  type GoalDeal,
  recomputeSalesGoalsOfDeals,
} from '../utils/recompute-sales-goals';

type OpportunitySnapshot = GoalDeal & {
  dealStatus?: string | null;
  amount?: Money | null;
  deletedAt?: string | null;
};

const asWonDeal = (
  deal: OpportunitySnapshot | undefined,
): OpportunitySnapshot | undefined =>
  deal?.dealStatus === DEAL_STATUS.WON && !deal.deletedAt ? deal : undefined;

const countsTheSame = (
  before: OpportunitySnapshot,
  after: OpportunitySnapshot,
): boolean =>
  before.closeDate === after.closeDate &&
  before.ownerId === after.ownerId &&
  isSameMoney(before.amount, after.amount);

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<OpportunitySnapshot>>,
): Promise<void> => {
  // Only won deals count, so a change matters for the goals the deal counted
  // towards before and for those it counts towards now.
  const deals = batch.events.flatMap(({ properties }) => {
    const before = asWonDeal(
      'before' in properties ? properties.before : undefined,
    );
    const after = asWonDeal(
      'after' in properties ? properties.after : undefined,
    );

    return before && after && countsTheSame(before, after)
      ? []
      : [before, after].flatMap((deal) => deal ?? []);
  });

  await recomputeSalesGoalsOfDeals(createApplicationRecordClient(), deals);
};

export default defineLogicFunction({
  universalIdentifier: 'e1f14b4a-e0b4-45d7-a81d-b8f8f0979905',
  name: 'on-opportunity-changed-goals',
  description:
    'Recomputes the achieved amount of the sales goals when won revenue changes.',
  timeoutSeconds: 120,
  databaseEventTriggerSettings: {
    eventName: 'opportunity.*',
    batchMode: true,
  },
  handler,
});
