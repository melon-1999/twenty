import { REPLY_STATUS } from '../fields/opportunity-reply-status.field';
import { QUOTE_STATUS } from '../objects/quote.object';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { createRecordClient } from '../utils/record-client';
import { type NotificationItem } from './notifications-data';
import { fetchRecordsWithTruncation } from './use-records';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const EXPIRES_SOON_DAYS = 7;
const MAX_PAGES = 2;
const NEW_STAGE = 'NEW';
const NEW_LEAD_STATUS = 'NEW';
const DONE_STATUS = 'DONE';

export type MyDaySection<TRecord> = {
  records: TRecord[];
  isTruncated: boolean;
};

export type MyDayTask = {
  id: string;
  title: string | null;
  dueAt: string;
  missingFields: string | null;
};

export type MyDayDeal = {
  id: string;
  name: string | null;
  company: { name: string | null } | null;
};

export type MyDayInquiry = {
  id: string;
  name: string | null;
  companyName: string | null;
  createdAt: string;
  objectNameSingular: 'lead' | 'opportunity';
};

export type MyDayQuote = {
  id: string;
  name: string | null;
  validUntil: string | null;
  opportunity: {
    id: string;
    name: string | null;
    ownerId: string | null;
  } | null;
};

// A section that could not be loaded is null, so one missing permission does
// not take the whole page down.
export type MyDay = {
  tasks: MyDaySection<MyDayTask> | null;
  dealsToAnswer: MyDaySection<MyDayDeal> | null;
  inquiries: MyDaySection<MyDayInquiry> | null;
  quotes: MyDaySection<MyDayQuote> | null;
  notifications: MyDaySection<NotificationItem> | null;
};

// Records without an owner are shown to everyone so that nobody misses them.
const ownedByMemberOrNobody = (memberId: string) => ({
  or: [{ ownerId: { eq: memberId } }, { ownerId: { is: 'NULL' } }],
});

const startOfDay = (now: Date, dayOffset = 0): Date =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);

export const isOverdue = (dueAt: string, now: Date): boolean =>
  new Date(dueAt) < startOfDay(now);

const fetchTasks = (
  memberId: string,
  now: Date,
): Promise<MyDaySection<MyDayTask>> =>
  fetchRecordsWithTruncation<MyDayTask>(
    'tasks',
    {
      filter: {
        and: [
          { assigneeId: { eq: memberId } },
          {
            or: [{ status: { neq: DONE_STATUS } }, { status: { is: 'NULL' } }],
          },
          { dueAt: { lt: startOfDay(now, 1).toISOString() } },
        ],
      },
      orderBy: [{ dueAt: 'AscNullsLast' }],
    },
    { id: true, title: true, dueAt: true, missingFields: true },
    MAX_PAGES,
  );

const fetchDealsToAnswer = (
  memberId: string,
): Promise<MyDaySection<MyDayDeal>> =>
  fetchRecordsWithTruncation<MyDayDeal>(
    'opportunities',
    {
      filter: {
        and: [
          { replyStatus: { eq: REPLY_STATUS.AWAITING_REPLY } },
          { dealStatus: { eq: DEAL_STATUS.OPEN } },
          ownedByMemberOrNobody(memberId),
        ],
      },
      orderBy: [{ updatedAt: 'DescNullsLast' }],
    },
    { id: true, name: true, company: { name: true } },
    MAX_PAGES,
  );

type NewLeadNode = Omit<MyDayInquiry, 'objectNameSingular'>;
type NewDealNode = MyDayDeal & { createdAt: string };

const NEWEST_FIRST = [{ createdAt: 'DescNullsLast' }];

const fetchInquiries = async (
  memberId: string,
): Promise<MyDaySection<MyDayInquiry>> => {
  const [leads, deals] = await Promise.all([
    fetchRecordsWithTruncation<NewLeadNode>(
      'leads',
      {
        filter: {
          and: [
            { status: { eq: NEW_LEAD_STATUS } },
            ownedByMemberOrNobody(memberId),
          ],
        },
        orderBy: NEWEST_FIRST,
      },
      { id: true, name: true, companyName: true, createdAt: true },
      MAX_PAGES,
    ),
    fetchRecordsWithTruncation<NewDealNode>(
      'opportunities',
      {
        filter: {
          and: [
            { stage: { eq: NEW_STAGE } },
            { dealStatus: { eq: DEAL_STATUS.OPEN } },
            ownedByMemberOrNobody(memberId),
          ],
        },
        orderBy: NEWEST_FIRST,
      },
      { id: true, name: true, company: { name: true }, createdAt: true },
      MAX_PAGES,
    ),
  ]);

  return {
    records: [
      ...leads.records.map((lead) => ({
        ...lead,
        objectNameSingular: 'lead' as const,
      })),
      ...deals.records.map(({ company, ...deal }) => ({
        ...deal,
        companyName: company?.name ?? null,
        objectNameSingular: 'opportunity' as const,
      })),
    ].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    isTruncated: leads.isTruncated || deals.isTruncated,
  };
};

const fetchOpenQuotes = (memberId: string): Promise<MyDaySection<MyDayQuote>> =>
  fetchRecordsWithTruncation<MyDayQuote>(
    'quotes',
    {
      filter: {
        and: [
          { status: { eq: QUOTE_STATUS.SENT } },
          {
            or: [
              { opportunityId: { is: 'NULL' } },
              { opportunity: ownedByMemberOrNobody(memberId) },
            ],
          },
        ],
      },
      orderBy: [{ validUntil: 'AscNullsLast' }],
    },
    {
      id: true,
      name: true,
      validUntil: true,
      opportunity: { id: true, name: true, ownerId: true },
    },
    MAX_PAGES,
  );

const fetchUnreadNotifications = (
  memberId: string,
): Promise<MyDaySection<NotificationItem>> =>
  fetchRecordsWithTruncation<NotificationItem>(
    'salesNotifications',
    {
      filter: {
        and: [{ recipientId: { eq: memberId } }, { readAt: { is: 'NULL' } }],
      },
      orderBy: NEWEST_FIRST,
    },
    {
      id: true,
      name: true,
      body: true,
      kind: true,
      recordObject: true,
      recordId: true,
      readAt: true,
      createdAt: true,
    },
    MAX_PAGES,
  );

const nullOnFailure = <TResult>(
  promise: Promise<TResult>,
): Promise<TResult | null> => promise.catch(() => null);

export const fetchMyDay = async (
  memberId: string,
  now: Date,
): Promise<MyDay> => {
  const [tasks, dealsToAnswer, inquiries, quotes, notifications] =
    await Promise.all([
      nullOnFailure(fetchTasks(memberId, now)),
      nullOnFailure(fetchDealsToAnswer(memberId)),
      nullOnFailure(fetchInquiries(memberId)),
      nullOnFailure(fetchOpenQuotes(memberId)),
      nullOnFailure(fetchUnreadNotifications(memberId)),
    ]);

  return { tasks, dealsToAnswer, inquiries, quotes, notifications };
};

export const markTaskDone = async (taskId: string): Promise<void> => {
  await createRecordClient().mutation({
    updateTask: {
      __args: { id: taskId, data: { status: DONE_STATUS } },
      id: true,
    },
  });
};

export type QuoteExpiry = 'EXPIRED' | 'EXPIRES_SOON' | 'OPEN';

// A quote is still valid on its last day.
export const getQuoteExpiry = (
  validUntil: string | null,
  now: Date,
): QuoteExpiry => {
  if (validUntil === null) {
    return 'OPEN';
  }

  const daysLeft =
    (Date.parse(validUntil.slice(0, 10)) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
    DAY_IN_MS;

  if (daysLeft < 0) {
    return 'EXPIRED';
  }

  return daysLeft <= EXPIRES_SOON_DAYS ? 'EXPIRES_SOON' : 'OPEN';
};
