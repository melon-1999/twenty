import { type RecordClient } from '../record-client';

type StoredRecord = Record<string, unknown> & { id: string };
type Store = Record<string, StoredRecord[]>;
type Filter = Record<string, unknown>;
type Args = {
  filter?: Filter;
  id?: string;
  data?: Record<string, unknown> | Record<string, unknown>[];
};

const PLURAL_BY_SINGULAR: Record<string, string> = {
  opportunity: 'opportunities',
  company: 'companies',
};

const toPlural = (singular: string) =>
  PLURAL_BY_SINGULAR[singular] ?? `${singular}s`;

const matches = (record: StoredRecord, filter: Filter): boolean =>
  Object.entries(filter).every(([key, condition]) => {
    if (key === 'and') {
      return (condition as Filter[]).every((part) => matches(record, part));
    }

    if (key === 'or') {
      return (condition as Filter[]).some((part) => matches(record, part));
    }

    const stored = record[key] ?? null;

    return Object.entries(condition as Filter).every(([operator, operand]) => {
      switch (operator) {
        case 'eq':
          return stored === operand;
        case 'in':
          return (operand as unknown[]).includes(stored);
        case 'is':
          return (stored === null) === (operand === 'NULL');
        default:
          throw new Error(`Unknown operator ${operator}`);
      }
    });
  });

// Like the server: deleted records stay hidden unless the filter names
// deletedAt, but still occupy their id.
export const createDeviceWorkspace = (store: Store) => {
  const hooks: { beforeMutation?: (name: string) => void } = {};
  const mutationNames: string[] = [];

  const find = (plural: string, { filter = {} }: Args) =>
    (store[plural] ?? []).filter(
      (record) =>
        matches(record, filter) &&
        (!record.deletedAt || JSON.stringify(filter).includes('deletedAt')),
    );

  const create = (plural: string, data: Record<string, unknown>) => {
    const records = (store[plural] ??= []);
    const record = { id: `${plural}-${records.length + 1}`, ...data };

    if (records.some(({ id }) => id === record.id)) {
      throw new Error(`Duplicate id ${record.id} in ${plural}`);
    }

    records.push(record);

    return { id: record.id };
  };

  const client: RecordClient = {
    query: async (selection) =>
      Object.fromEntries(
        Object.entries(selection).map(([name, value]) => {
          const args = (value as { __args: Args }).__args;

          if (!(value as { edges?: unknown }).edges) {
            return [name, find(toPlural(name), args)[0] ?? null];
          }

          return [
            name,
            {
              edges: find(name, args).map((node) => ({
                node:
                  name === 'taskTargets'
                    ? {
                        ...node,
                        task: find('tasks', {
                          filter: { id: { eq: node.taskId } },
                        })[0],
                      }
                    : node,
              })),
              pageInfo: { hasNextPage: false },
            },
          ];
        }),
      ),
    mutation: async (selection) => {
      const [[name, value]] = Object.entries(selection);
      const { id, data } = (value as { __args: Args }).__args;
      const suffix = name.replace(/^(create|update)/, '');
      const objectName = suffix[0].toLowerCase() + suffix.slice(1);

      hooks.beforeMutation?.(name);
      mutationNames.push(name);

      if (Array.isArray(data)) {
        return { [name]: data.map((item) => create(objectName, item)) };
      }

      if (name.startsWith('create')) {
        return { [name]: create(toPlural(objectName), data ?? {}) };
      }

      const record = store[toPlural(objectName)]?.find(
        (candidate) => candidate.id === id,
      );

      if (!record) {
        throw new Error(`${name}: ${id} not found`);
      }

      Object.assign(record, data);

      return { [name]: { id } };
    },
  };

  return { client, store, hooks, mutationNames };
};
