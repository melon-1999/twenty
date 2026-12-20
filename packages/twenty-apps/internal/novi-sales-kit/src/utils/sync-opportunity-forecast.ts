import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createRecordClient, type RecordClient } from './record-client';
import { DEFAULT_PROBABILITY_BY_STAGE } from './stage-probability';
import { type Money, toMicros } from './money';

export type OpportunitySnapshot = {
  id?: string | null;
  stage?: string | null;
  probability?: number | null;
  amount?: Money | null;
  weightedAmount?: Money | null;
};

export const syncOneOpportunityForecast = async (
  client: RecordClient,
  opportunity: OpportunitySnapshot,
  hasStageChanged: boolean,
): Promise<void> => {
  const hasNoProbability =
    opportunity.probability === null || opportunity.probability === undefined;
  const stageProbability =
    DEFAULT_PROBABILITY_BY_STAGE[opportunity.stage ?? ''];
  const probability =
    (hasStageChanged || hasNoProbability) && stageProbability !== undefined
      ? stageProbability
      : opportunity.probability;
  const amountMicros = toMicros(opportunity.amount);
  const weightedMicros =
    amountMicros === null || probability === null || probability === undefined
      ? null
      : Math.round((amountMicros * probability) / 100);
  const data: Record<string, unknown> = {};

  if (probability !== opportunity.probability) {
    data.probability = probability;
  }

  if (weightedMicros !== toMicros(opportunity.weightedAmount)) {
    data.weightedAmount =
      weightedMicros === null
        ? null
        : {
            amountMicros: weightedMicros,
            currencyCode: opportunity.amount?.currencyCode,
          };
  }

  if (Object.keys(data).length > 0 && opportunity.id) {
    await client.mutation({
      updateOpportunity: { __args: { id: opportunity.id, data }, id: true },
    });
  }
};

export const syncOpportunityForecast = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<OpportunitySnapshot>>,
): Promise<void> => {
  const client = createRecordClient();

  for (const event of batch.events) {
    const { properties } = event;
    const opportunity = 'after' in properties ? properties.after : undefined;

    if (!opportunity) {
      continue;
    }

    const before = 'before' in properties ? properties.before : undefined;

    await syncOneOpportunityForecast(
      client,
      { ...opportunity, id: opportunity.id ?? event.recordId },
      before !== undefined && before.stage !== opportunity.stage,
    );
  }
};
