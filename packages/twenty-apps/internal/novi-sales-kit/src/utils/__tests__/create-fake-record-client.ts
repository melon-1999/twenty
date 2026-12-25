import { type RecordClient } from '../record-client';

export type QueryArgs = {
  filter?: Record<string, unknown>;
  first?: number;
  after?: string;
  orderBy?: Record<string, unknown>[];
};

type Mutation = {
  name: string;
  args: { id?: string; data?: Record<string, unknown> };
};

type Resolver = (args: QueryArgs) => unknown[];

// Answers list queries page by page and records every mutation. An object in
// `endless` always claims to have another page.
export const createFakeRecordClient = ({
  records,
  endless = [],
  onMutation,
}: {
  records: Record<string, Resolver>;
  endless?: string[];
  onMutation?: (mutation: Mutation) => void;
}) => {
  const queries: { name: string; args: QueryArgs }[] = [];
  const mutations: Mutation[] = [];
  const client: RecordClient = {
    query: async (selection) => {
      const [[name, value]] = Object.entries(selection);
      const args = (value as { __args: QueryArgs }).__args;
      const nodes = records[name]?.(args) ?? [];
      const start = Number(args.after ?? 0);
      const end = start + (args.first ?? 200);

      queries.push({ name, args });

      return {
        [name]: {
          edges: nodes.slice(start, end).map((node) => ({ node })),
          pageInfo: {
            hasNextPage: endless.includes(name) || end < nodes.length,
            endCursor: String(end),
          },
        },
      };
    },
    mutation: async (selection) => {
      const [[name, value]] = Object.entries(selection);
      const mutation = {
        name,
        args: (value as { __args: Mutation['args'] }).__args,
      };

      onMutation?.(mutation);
      mutations.push(mutation);

      return {
        [name]: {
          id: mutation.args.id ?? mutation.args.data?.id ?? `${name}-id`,
        },
      };
    },
  };

  return { client, queries, mutations };
};

// Collects the values of every `{ [field]: { in: [...] } }` in a filter.
export const idsInFilter = (filter: unknown, field: string): string[] => {
  if (typeof filter !== 'object' || filter === null) {
    return [];
  }

  return Object.entries(filter).flatMap(([key, value]) =>
    key === field && Array.isArray((value as { in?: string[] })?.in)
      ? (value as { in: string[] }).in
      : idsInFilter(value, field),
  );
};
