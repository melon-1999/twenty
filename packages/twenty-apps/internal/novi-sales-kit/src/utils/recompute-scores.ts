import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { fetchAllPages } from './next-activity';
import {
  createApplicationRecordClient,
  type RecordClient,
} from './record-client';
import {
  computeDealScore,
  computeLeadScore,
  type DealForScore,
  type LeadForScore,
  rateScore,
} from './scoring';

type Scored = { id: string; score?: number | null; scoreRating?: string | null };

type ScoreKind = {
  objectNamePlural: string;
  updateManyMutation: string;
  node: Record<string, unknown>;
  compute: (record: Scored, now: Date) => number;
};

const LEAD_KIND: ScoreKind = {
  objectNamePlural: 'leads',
  updateManyMutation: 'updateLeads',
  node: {
    id: true,
    score: true,
    scoreRating: true,
    email: { primaryEmail: true },
    phone: { primaryPhoneNumber: true },
    companyName: true,
    source: true,
    status: true,
    message: true,
    createdAt: true,
  },
  compute: (record, now) => computeLeadScore(record as LeadForScore, now),
};

const DEAL_KIND: ScoreKind = {
  objectNamePlural: 'opportunities',
  updateManyMutation: 'updateOpportunities',
  node: {
    id: true,
    score: true,
    scoreRating: true,
    dealStatus: true,
    amount: { amountMicros: true },
    closeDate: true,
    pointOfContactId: true,
    companyId: true,
    probability: true,
    activityStatus: true,
    stageChangedAt: true,
  },
  compute: (record, now) => computeDealScore(record as DealForScore, now),
};

// Writes only changed scores, grouped by value so a nightly run needs at most
// 101 requests per object. The triggers ignore the score fields, so these
// writes do not start another run.
const writeScores = async (
  client: RecordClient,
  kind: ScoreKind,
  records: Scored[],
  now: Date,
): Promise<number> => {
  const idsByScore = new Map<number, string[]>();

  for (const record of records) {
    const score = kind.compute(record, now);

    if (record.score !== score || record.scoreRating !== rateScore(score)) {
      idsByScore.set(score, [...(idsByScore.get(score) ?? []), record.id]);
    }
  }

  for (const [score, ids] of idsByScore) {
    await client.mutation({
      [kind.updateManyMutation]: {
        __args: {
          filter: { id: { in: ids } },
          data: { score, scoreRating: rateScore(score) },
        },
        id: true,
      },
    });
  }

  return [...idsByScore.values()].reduce((total, ids) => total + ids.length, 0);
};

const scoreRecordsFromEvents = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<{ id?: string | null }>>,
  kind: ScoreKind,
): Promise<void> => {
  const ids = [
    ...new Set(
      batch.events.flatMap((event) => {
        const after = 'after' in event.properties ? event.properties.after : undefined;

        return after?.id ? [after.id] : [];
      }),
    ),
  ];

  if (ids.length === 0) {
    return;
  }

  const client = createApplicationRecordClient();
  const records = await fetchAllPages<Scored>(
    client,
    kind.objectNamePlural,
    { id: { in: ids } },
    kind.node,
  );

  await writeScores(client, kind, records, new Date());
};

export const scoreLeadsFromEvents = (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<{ id?: string | null }>>,
): Promise<void> => scoreRecordsFromEvents(batch, LEAD_KIND);

export const scoreDealsFromEvents = (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<{ id?: string | null }>>,
): Promise<void> => scoreRecordsFromEvents(batch, DEAL_KIND);

// Age-based points change without any event, so everything is rescored nightly.
export const rescoreAllRecords = async (
  client: RecordClient,
  now: Date,
): Promise<{ leads: number; deals: number }> => {
  const [leads, deals] = await Promise.all([
    fetchAllPages<Scored>(client, LEAD_KIND.objectNamePlural, {}, LEAD_KIND.node),
    fetchAllPages<Scored>(client, DEAL_KIND.objectNamePlural, {}, DEAL_KIND.node),
  ]);

  return {
    leads: await writeScores(client, LEAD_KIND, leads, now),
    deals: await writeScores(client, DEAL_KIND, deals, now),
  };
};

export const rescoreAll = (): Promise<{ leads: number; deals: number }> =>
  rescoreAllRecords(createApplicationRecordClient(), new Date());
