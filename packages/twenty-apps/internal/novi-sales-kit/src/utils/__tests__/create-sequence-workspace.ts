import { vi } from 'vitest';
import { createFakeRecordClient } from './create-fake-record-client';

type StoredRecord = Record<string, unknown> & { id: string };

const compare = (value: unknown, operator: string, expected: unknown) => {
  switch (operator) {
    case 'eq':
      return value === expected;
    case 'in':
      return (expected as unknown[]).includes(value);
    case 'gte':
      return String(value) >= String(expected);
    case 'lt':
      return (value ?? null) !== null && String(value) < String(expected);
    case 'is':
      return (value ?? null) === null
        ? expected === 'NULL'
        : expected === 'NOT_NULL';
    default:
      throw new Error(`Unknown operator ${operator}`);
  }
};

const OPERATORS = ['eq', 'in', 'gte', 'lt', 'is'];

export const matches = (
  record: unknown,
  filter: Record<string, unknown>,
): boolean =>
  Object.entries(filter).every(([key, condition]) => {
    if (key === 'and') {
      return (condition as Record<string, unknown>[]).every((part) =>
        matches(record, part),
      );
    }

    if (key === 'or') {
      return (condition as Record<string, unknown>[]).some((part) =>
        matches(record, part),
      );
    }

    const value = (record as Record<string, unknown> | null)?.[key];

    return Object.entries(condition as Record<string, unknown>).every(
      ([operator, expected]) =>
        OPERATORS.includes(operator)
          ? compare(value, operator, expected)
          : matches(value, { [operator]: expected }),
    );
  });

const TABLE_BY_SINGULAR: Record<string, string> = {
  SequenceSend: 'sequenceSends',
  SequenceEnrollment: 'sequenceEnrollments',
  Task: 'tasks',
  TaskTarget: 'taskTargets',
};

export const PERSON = {
  id: 'person',
  name: { firstName: 'Anna', lastName: 'Berg' },
  emails: { primaryEmail: 'anna@example.com' },
  company: { name: 'Praxis Nord' },
  sequenceOptOut: false,
  emailTracking: 'NONE',
};

export const buildEnrollment = (
  overrides: Record<string, unknown> = {},
): StoredRecord => ({
  id: 'enrollment',
  createdAt: '2026-12-01T08:00:00.000Z',
  status: 'ACTIVE',
  sentSteps: 0,
  senderId: 'sender',
  sequenceId: 'sequence',
  sequence: { name: 'Sequenz', isActive: true, isTemplate: false },
  person: PERSON,
  ...overrides,
});

export const buildStep = (
  id: string,
  stepOrder: number,
  overrides: Record<string, unknown> = {},
): StoredRecord => ({
  id,
  sequenceId: 'sequence',
  stepOrder,
  stepType: 'EMAIL',
  delayDays: 0,
  subject: `Betreff ${id}`,
  body: 'Hallo {{firstName}}',
  ...overrides,
});

// Keeps what is written, so a second run sees what the first one left behind.
export const createSequenceWorkspace = (
  initial: Partial<Record<string, StoredRecord[]>>,
) => {
  const tables: Record<string, StoredRecord[]> = {
    sequenceEnrollments: [],
    sequenceSteps: [],
    sequenceSends: [],
    messageParticipants: [],
    tasks: [],
    taskTargets: [],
    ...(initial as Record<string, StoredRecord[]>),
  };
  const beforeMutation = vi.fn<(name: string, id: string) => void>();
  const { client, queries } = createFakeRecordClient({
    records: Object.fromEntries(
      Object.keys(tables).map((table) => [
        table,
        ({ filter = {}, orderBy }) => {
          const found = tables[table]
            .filter((record) => matches(record, filter))
            .map((record) => ({ ...record }));

          return orderBy?.some((order) => 'createdAt' in order)
            ? found.sort((left, right) =>
                String(right.createdAt).localeCompare(String(left.createdAt)),
              )
            : found;
        },
      ]),
    ),
    onMutation: ({ name, args }) => {
      const [, action, objectName] = /^(create|update)(.+)$/.exec(name) ?? [];
      const filter = (args as { filter?: Record<string, unknown> }).filter;
      const table =
        tables[
          TABLE_BY_SINGULAR[filter ? objectName.slice(0, -1) : objectName]
        ];
      const id = (args.id ?? args.data?.id) as string;

      beforeMutation(name, id);

      if (action === 'update' && filter) {
        table
          .filter((record) => matches(record, filter))
          .forEach((record) => Object.assign(record, args.data));

        return;
      }

      if (action === 'update') {
        const record = table.find((candidate) => candidate.id === id);

        if (!record) {
          throw new Error(`${name}: ${id} not found`);
        }

        Object.assign(record, args.data);

        return;
      }

      if (table.some((record) => record.id === id)) {
        throw new Error(`${name}: duplicate id ${id}`);
      }

      table.push({
        createdAt: new Date().toISOString(),
        ...args.data,
        id,
      });
    },
  });

  return { client, queries, tables, beforeMutation };
};
