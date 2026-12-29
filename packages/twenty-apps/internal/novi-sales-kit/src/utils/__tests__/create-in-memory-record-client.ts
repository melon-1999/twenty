import { type RecordClient } from '../record-client';

export type StoredRecord = Record<string, unknown> & { id: string };

type Store = Record<string, StoredRecord[]>;

type Args = {
  filter?: Record<string, unknown>;
  first?: number;
  after?: string | null;
  id?: string;
  data?: Record<string, unknown>;
};

const compare = (operator: string, value: unknown, operand: unknown) => {
  const stored = value ?? null;

  switch (operator) {
    case 'eq':
      return stored === operand || (operand === '' && stored === null);
    case 'neq':
      return stored !== operand;
    case 'in':
      return (operand as unknown[]).includes(stored);
    case 'is':
      return (stored === null) === (operand === 'NULL');
    case 'gte':
      return stored !== null && (stored as string) >= (operand as string);
    case 'lt':
      return stored !== null && (stored as string) < (operand as string);
    default:
      throw new Error(`Unknown operator ${operator}`);
  }
};

export const matchesFilter = (
  value: unknown,
  filter: Record<string, unknown> = {},
): boolean =>
  Object.entries(filter).every(([key, condition]) => {
    if (key === 'and') {
      return (condition as Record<string, unknown>[]).every((part) =>
        matchesFilter(value, part),
      );
    }

    if (key === 'or') {
      return (condition as Record<string, unknown>[]).some((part) =>
        matchesFilter(value, part),
      );
    }

    return typeof condition === 'object' &&
      condition !== null &&
      !Array.isArray(condition)
      ? matchesFilter(
          (value as Record<string, unknown> | null)?.[key],
          condition as Record<string, unknown>,
        )
      : compare(key, value, condition);
  });

const SINGULAR: Record<string, string> = {
  opportunities: 'opportunity',
  people: 'person',
  companies: 'company',
};

const toMutationSuffix = (plural: string) => {
  const singular = SINGULAR[plural] ?? plural.slice(0, -1);

  return `${singular[0].toUpperCase()}${singular.slice(1)}`;
};

// Keeps records by plural object name and applies filtered updates like the
// server does: the filter is checked in the same step as the write.
export const createInMemoryRecordClient = (initialRecords: Store) => {
  const store = structuredClone(initialRecords);
  const mutations: { name: string; args: Args }[] = [];
  const queries: { name: string; args: Args }[] = [];
  const hooks: {
    beforeMutation?: (name: string, args: Args) => void | Promise<void>;
  } = {};

  const client: RecordClient = {
    query: async (selection) => {
      const result: Record<string, unknown> = {};

      for (const [name, value] of Object.entries(selection)) {
        const args = (value as { __args: Args }).__args;

        queries.push({ name, args });

        if (!(name in store)) {
          const plural = Object.keys(store).find(
            (key) => (SINGULAR[key] ?? key.slice(0, -1)) === name,
          );
          const found = plural
            ? store[plural].find((record) => matchesFilter(record, args.filter))
            : undefined;

          result[name] = found ? { ...found } : null;
          continue;
        }

        const matching = store[name].filter((record) =>
          matchesFilter(record, args.filter),
        );
        const start = Number(args.after ?? 0);
        const end = start + (args.first ?? 200);

        result[name] = {
          edges: matching
            .slice(start, end)
            .map((node) => ({ node: { ...node } })),
          pageInfo: {
            hasNextPage: end < matching.length,
            endCursor: String(end),
          },
          sumAmountAmountMicros: matching.reduce(
            (sum, { amount }) =>
              sum + ((amount as { amountMicros?: number })?.amountMicros ?? 0),
            0,
          ),
        };
      }

      return result;
    },
    mutation: async (selection) => {
      const [[name, value]] = Object.entries(selection);
      const args = (value as { __args: Args }).__args;

      await hooks.beforeMutation?.(name, args);
      mutations.push({ name, args });

      for (const [plural, records] of Object.entries(store)) {
        const suffix = toMutationSuffix(plural);

        if (name === `create${suffix}`) {
          const record = {
            id: `${plural}-${records.length + 1}`,
            ...args.data,
          };

          records.push(record);

          return { [name]: { id: record.id } };
        }

        const isUpdateMany =
          name === `update${plural[0].toUpperCase()}${plural.slice(1)}`;

        if (name === `update${suffix}` || isUpdateMany) {
          const updated = records.filter((record) =>
            isUpdateMany
              ? matchesFilter(record, args.filter)
              : record.id === args.id,
          );

          updated.forEach((record) => Object.assign(record, args.data));

          return {
            [name]: isUpdateMany
              ? updated.map(({ id }) => ({ id }))
              : { id: updated[0]?.id },
          };
        }
      }

      throw new Error(`Unknown mutation ${name}`);
    },
  };

  return { client, store, mutations, queries, hooks };
};
