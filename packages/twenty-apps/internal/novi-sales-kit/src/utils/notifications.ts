import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import {
  NOTIFICATION_KIND,
  type NotificationKind,
} from '../objects/sales-notification.object';
import { buildFollowerDigestLines, DIGEST_FIELDS } from './deal-followers';
import { createMetadataClient } from './metadata-client';
import { fetchAllPages } from './next-activity';
import {
  createApplicationRecordClient,
  type RecordClient,
} from './record-client';
import { loadOpportunityFields } from './stage-requirements';

export type NotificationInput = {
  recipientId: string;
  kind: NotificationKind;
  title: string;
  body?: string | null;
  recordObject: string;
  recordId: string;
};

const TITLE_MAX_LENGTH = 200;

export const createNotification = async (
  client: RecordClient,
  notification: NotificationInput,
): Promise<void> => {
  await client.mutation({
    createSalesNotification: {
      __args: {
        data: {
          name: notification.title.slice(0, TITLE_MAX_LENGTH),
          body: notification.body ?? null,
          recipientId: notification.recipientId,
          kind: notification.kind,
          recordObject: notification.recordObject,
          recordId: notification.recordId,
        },
      },
      id: true,
    },
  });
};

type RecordEvent<TRecord> = ObjectRecordEvent<TRecord>;

const getBefore = <TRecord>(
  event: RecordEvent<TRecord>,
): TRecord | undefined =>
  'before' in event.properties ? event.properties.before : undefined;

const getAfter = <TRecord>(event: RecordEvent<TRecord>): TRecord | undefined =>
  'after' in event.properties ? event.properties.after : undefined;

type Diff = Record<string, { before?: unknown; after?: unknown } | undefined>;

const getDiff = <TRecord>(event: RecordEvent<TRecord>): Diff =>
  'diff' in event.properties && event.properties.diff
    ? (event.properties.diff as Diff)
    : {};

// Someone handing a record to themself needs no note about it.
export const shouldNotifyAssignee = (
  assigneeId: string | null | undefined,
  previousAssigneeId: string | null | undefined,
  actorMemberId: string | null | undefined,
): assigneeId is string =>
  !!assigneeId &&
  assigneeId !== previousAssigneeId &&
  assigneeId !== actorMemberId;

type DealRecord = {
  id?: string | null;
  name?: string | null;
  ownerId?: string | null;
};

type MemberNode = {
  id: string;
  name?: { firstName?: string | null; lastName?: string | null } | null;
};

const loadMemberNames = async (
  client: RecordClient,
): Promise<Record<string, string>> =>
  Object.fromEntries(
    (
      await fetchAllPages<MemberNode>(
        client,
        'workspaceMembers',
        {},
        {
          id: true,
          name: { firstName: true, lastName: true },
        },
      )
    ).map((member) => [
      member.id,
      [member.name?.firstName, member.name?.lastName].filter(Boolean).join(' '),
    ]),
  );

export const notifyDealChanges = async (
  batch: DatabaseEventBatchPayload<RecordEvent<DealRecord>>,
): Promise<void> => {
  const client = createApplicationRecordClient();
  const changedEvents = batch.events.filter((event) =>
    DIGEST_FIELDS.some((field) => getDiff(event)[field] !== undefined),
  );

  if (changedEvents.length === 0) {
    return;
  }

  const opportunityIds = [
    ...new Set(changedEvents.map((event) => event.recordId)),
  ];
  const followers = await fetchAllPages<{
    opportunityId: string | null;
    memberId: string | null;
  }>(
    client,
    'dealFollowers',
    { opportunityId: { in: opportunityIds } },
    { opportunityId: true, memberId: true },
  );
  const { stageOptions } = await loadOpportunityFields(createMetadataClient());
  const stageLabels = Object.fromEntries(
    stageOptions.map((option) => [option.value, option.label]),
  );
  const memberNames = await loadMemberNames(client);

  for (const event of changedEvents) {
    const before = getBefore(event);
    const after = getAfter(event);
    const actorMemberId = event.workspaceMemberId ?? null;
    const dealName = after?.name ?? before?.name ?? 'Deal';

    if (shouldNotifyAssignee(after?.ownerId, before?.ownerId, actorMemberId)) {
      await createNotification(client, {
        recipientId: after.ownerId,
        kind: NOTIFICATION_KIND.ASSIGNED,
        title: `Deal zugewiesen: ${dealName}`,
        body: actorMemberId
          ? `Von ${memberNames[actorMemberId] || 'jemandem'}`
          : null,
        recordObject: 'opportunity',
        recordId: event.recordId,
      });
    }

    const recipients = new Set(
      followers
        .filter((follower) => follower.opportunityId === event.recordId)
        .flatMap((follower) => (follower.memberId ? [follower.memberId] : [])),
    );

    for (const memberId of recipients) {
      const lines = buildFollowerDigestLines({
        changes: [
          {
            opportunityId: event.recordId,
            happensAt: new Date().toISOString(),
            actorMemberId,
            diff: getDiff(event),
          },
        ],
        memberId,
        dealNames: { [event.recordId]: dealName },
        stageLabels,
        memberNames,
      }).map((line) => line.replace(/^- /, ''));

      if (lines.length === 0) {
        continue;
      }

      await createNotification(client, {
        recipientId: memberId,
        kind: NOTIFICATION_KIND.DEAL_CHANGED,
        title: lines[0],
        body: [
          ...lines.slice(1).map((line) => line.replace(`${dealName}: `, '')),
          actorMemberId
            ? `Von ${memberNames[actorMemberId] || 'jemandem'}`
            : '',
        ]
          .filter(Boolean)
          .join('\n'),
        recordObject: 'opportunity',
        recordId: event.recordId,
      });
    }
  }
};

type LeadRecord = {
  id?: string | null;
  name?: string | null;
  ownerId?: string | null;
};

export const notifyLeadAssigned = async (
  batch: DatabaseEventBatchPayload<RecordEvent<LeadRecord>>,
): Promise<void> => {
  const client = createApplicationRecordClient();

  for (const event of batch.events) {
    const before = getBefore(event);
    const after = getAfter(event);

    if (
      shouldNotifyAssignee(
        after?.ownerId,
        before?.ownerId,
        event.workspaceMemberId,
      )
    ) {
      await createNotification(client, {
        recipientId: after.ownerId,
        kind: NOTIFICATION_KIND.ASSIGNED,
        title: `Lead zugewiesen: ${after.name ?? 'Lead'}`,
        recordObject: 'lead',
        recordId: event.recordId,
      });
    }
  }
};

type TaskRecord = {
  id?: string | null;
  title?: string | null;
  assigneeId?: string | null;
  dueAt?: string | null;
};

export const notifyTaskAssigned = async (
  batch: DatabaseEventBatchPayload<RecordEvent<TaskRecord>>,
): Promise<void> => {
  const client = createApplicationRecordClient();

  for (const event of batch.events) {
    const before = getBefore(event);
    const after = getAfter(event);

    if (
      shouldNotifyAssignee(
        after?.assigneeId,
        before?.assigneeId,
        event.workspaceMemberId,
      )
    ) {
      await createNotification(client, {
        recipientId: after.assigneeId,
        kind: NOTIFICATION_KIND.TASK_ASSIGNED,
        title: `Neue Aufgabe: ${after.title || 'Ohne Titel'}`,
        body: after.dueAt
          ? `Fällig am ${new Date(after.dueAt).toLocaleDateString('de-DE', {
              timeZone: 'Europe/Berlin',
            })}`
          : null,
        recordObject: 'task',
        recordId: event.recordId,
      });
    }
  }
};

const DESTROY_BATCH_SIZE = 100;
const READ_NOTIFICATION_RETENTION_DAYS = 30;
const UNREAD_NOTIFICATION_RETENTION_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

export const deleteOldNotifications = async (
  client: RecordClient,
  now: Date,
): Promise<number> => {
  const old = await fetchAllPages<{ id: string }>(
    client,
    'salesNotifications',
    {
      or: [
        {
          readAt: {
            lt: new Date(
              now.getTime() - READ_NOTIFICATION_RETENTION_DAYS * DAY_MS,
            ).toISOString(),
          },
        },
        {
          and: [
            { readAt: { is: 'NULL' } },
            {
              createdAt: {
                lt: new Date(
                  now.getTime() - UNREAD_NOTIFICATION_RETENTION_DAYS * DAY_MS,
                ).toISOString(),
              },
            },
          ],
        },
      ],
    },
    { id: true },
  );

  for (let start = 0; start < old.length; start += DESTROY_BATCH_SIZE) {
    const ids = old
      .slice(start, start + DESTROY_BATCH_SIZE)
      .map(({ id }) => id);

    await client.mutation({
      destroySalesNotifications: {
        __args: { filter: { id: { in: ids } } },
        id: true,
      },
    });
  }

  return old.length;
};
