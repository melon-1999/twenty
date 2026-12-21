import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createRecordClient, type RecordClient } from './record-client';
import { splitRequirementList } from './stage-requirements';

const DONE_STATUS = 'DONE';

type TaskFieldKind = 'value' | 'body' | 'targets';

type TaskField = { name: string; label: string; kind: TaskFieldKind };

const TASK_FIELDS: { field: TaskField; aliases: string[] }[] = [
  {
    field: { name: 'outcome', label: 'Ergebnis', kind: 'value' },
    aliases: ['ergebnis', 'outcome'],
  },
  {
    field: { name: 'priority', label: 'Priorität', kind: 'value' },
    aliases: ['priorität', 'prioritaet', 'priority'],
  },
  {
    field: { name: 'dueAt', label: 'Fälligkeit', kind: 'value' },
    aliases: ['fälligkeit', 'faelligkeit', 'fällig', 'due date', 'dueat'],
  },
  {
    field: { name: 'assigneeId', label: 'Zuständig', kind: 'value' },
    aliases: [
      'zuständig',
      'zustaendig',
      'zuständiger',
      'assignee',
      'verantwortlich',
    ],
  },
  {
    field: { name: 'bodyV2', label: 'Beschreibung', kind: 'body' },
    aliases: ['beschreibung', 'notiz', 'text', 'body', 'description'],
  },
  {
    field: { name: 'taskTargets', label: 'Verknüpfung', kind: 'targets' },
    aliases: [
      'verknüpfung',
      'verknuepfung',
      'verknüpft mit',
      'relations',
      'bezug',
    ],
  },
];

export const resolveTaskFields = (requiredFields: string): TaskField[] => {
  const resolved: TaskField[] = [];

  for (const entry of splitRequirementList(requiredFields)) {
    const key = entry.trim().toLowerCase();
    const match = TASK_FIELDS.find(({ aliases }) => aliases.includes(key));

    if (match && !resolved.includes(match.field)) {
      resolved.push(match.field);
    }
  }

  return resolved;
};

export type TaskValues = {
  id: string;
  status?: string | null;
  activityType?: string | null;
  missingFields?: string | null;
  outcome?: string | null;
  priority?: string | null;
  dueAt?: string | null;
  assigneeId?: string | null;
  bodyV2?: { markdown?: string | null } | null;
  taskTargets?: { edges?: { node: { id: string } }[] } | null;
};

const isFilled = (task: TaskValues, field: TaskField): boolean => {
  switch (field.kind) {
    case 'body':
      return (task.bodyV2?.markdown ?? '').trim().length > 0;
    case 'targets':
      return (task.taskTargets?.edges ?? []).length > 0;
    default: {
      const value = task[field.name as keyof TaskValues];

      return value !== null && value !== undefined && value !== '';
    }
  }
};

export type ActivityRule = { activityType: string; requiredFields: string };

export const findMissingTaskFields = (
  task: TaskValues,
  rules: ActivityRule[],
): string[] =>
  rules
    .filter((rule) => rule.activityType === (task.activityType ?? 'TASK'))
    .flatMap((rule) => resolveTaskFields(rule.requiredFields))
    .filter((field, index, fields) => fields.indexOf(field) === index)
    .filter((field) => !isFilled(task, field))
    .map((field) => field.label);

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const loadActivityRules = async (
  client: RecordClient,
): Promise<ActivityRule[]> => {
  const result = await client.query({
    activityRules: {
      __args: { filter: { isActive: { eq: true } }, first: 100 },
      edges: { node: { activityType: true, requiredFields: true } },
    },
  });

  return (
    (result.activityRules as Connection<Partial<ActivityRule>>)?.edges ?? []
  ).flatMap(({ node }) =>
    node.activityType && node.requiredFields
      ? [
          {
            activityType: node.activityType,
            requiredFields: node.requiredFields,
          },
        ]
      : [],
  );
};

const fetchTaskValues = async (
  client: RecordClient,
  taskId: string,
): Promise<TaskValues | undefined> => {
  const result = await client.query({
    task: {
      __args: { filter: { id: { eq: taskId } } },
      id: true,
      status: true,
      activityType: true,
      missingFields: true,
      outcome: true,
      priority: true,
      dueAt: true,
      assigneeId: true,
      bodyV2: { markdown: true },
      taskTargets: { edges: { node: { id: true } } },
    },
  });

  return (result.task as TaskValues | null | undefined) ?? undefined;
};

// Used by the automations, so a task that is about to be reopened does not
// plan the next activity first.
export const isBlockedByActivityRules = async (
  client: RecordClient,
  taskId: string,
): Promise<boolean> => {
  const rules = await loadActivityRules(client);
  const task =
    rules.length > 0 ? await fetchTaskValues(client, taskId) : undefined;

  return task !== undefined && findMissingTaskFields(task, rules).length > 0;
};

type TaskEventRecord = { id?: string | null; status?: string | null };

export const enforceActivityRules = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<TaskEventRecord>>,
): Promise<void> => {
  const client = createRecordClient();
  let rules: ActivityRule[] | undefined;

  for (const event of batch.events) {
    const before =
      'before' in event.properties ? event.properties.before : undefined;
    const after =
      'after' in event.properties ? event.properties.after : undefined;

    if (after?.status !== DONE_STATUS || before?.status === DONE_STATUS) {
      continue;
    }

    rules ??= await loadActivityRules(client);

    const task = await fetchTaskValues(client, event.recordId);

    if (!task || task.status !== DONE_STATUS) {
      continue;
    }

    const missing = findMissingTaskFields(task, rules);

    if (missing.length > 0) {
      await client.mutation({
        updateTask: {
          __args: {
            id: task.id,
            data: {
              status: before?.status || 'TODO',
              missingFields: `Zum Erledigen fehlt: ${missing.join(', ')}`,
            },
          },
          id: true,
        },
      });
    } else if (task.missingFields) {
      await client.mutation({
        updateTask: {
          __args: { id: task.id, data: { missingFields: null } },
          id: true,
        },
      });
    }
  }
};
