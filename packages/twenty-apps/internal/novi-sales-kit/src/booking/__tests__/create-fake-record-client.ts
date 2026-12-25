import { type RecordClient } from '../../utils/record-client';

type Row = Record<string, unknown>;
type Selection = Record<string, { __args?: Record<string, unknown> }>;
type Call = { name: string; args: Row };

const PAGE_SIZE_LIMIT = 200;

const matchesOperator = (
  value: unknown,
  operator: string,
  operand: unknown,
): boolean => {
  switch (operator) {
    case 'eq':
      return value === operand;
    case 'neq':
      return value !== null && value !== operand;
    case 'is':
      return (value === null) === (operand === 'NULL');
    case 'gt':
      return value !== null && String(value) > String(operand);
    case 'gte':
      return value !== null && String(value) >= String(operand);
    case 'lt':
      return value !== null && String(value) < String(operand);
    default:
      return matches((value ?? {}) as Row, { [operator]: operand });
  }
};

const matches = (row: Row, filter: Row): boolean =>
  Object.entries(filter).every(([key, condition]) => {
    if (key === 'and') {
      return (condition as Row[]).every((part) => matches(row, part));
    }

    if (key === 'or') {
      return (condition as Row[]).some((part) => matches(row, part));
    }

    return Object.entries(condition as Row).every(([operator, operand]) =>
      matchesOperator(row[key] ?? null, operator, operand),
    );
  });

// Answers the few queries and mutations of the booking pages from memory and
// caps pages like the server does.
export const createFakeRecordClient = (
  tables: Record<string, Row[]>,
  failingMutations: string[] = [],
) => {
  const mutations: Call[] = [];

  const client: RecordClient = {
    query: async (selection) => {
      const [[name, { __args = {} }]] = Object.entries(selection as Selection);

      const rows = (tables[name] ?? []).filter((row) =>
        matches(row, (__args.filter ?? {}) as Row),
      );
      const start = Number(__args.after ?? 0);
      const end =
        start + Math.min(Number(__args.first ?? PAGE_SIZE_LIMIT), PAGE_SIZE_LIMIT);

      return {
        [name]: {
          edges: rows.slice(start, end).map((node) => ({ node })),
          pageInfo: { hasNextPage: end < rows.length, endCursor: String(end) },
        },
      };
    },
    mutation: async (selection) => {
      const [[name, { __args = {} }]] = Object.entries(selection as Selection);
      const args = __args as { id?: string; data?: Row };

      mutations.push({ name, args });

      if (failingMutations.includes(name)) {
        throw new Error(`${name} failed`);
      }

      const bookings = (tables.bookings ??= []);

      if (name === 'createBooking') {
        bookings.push({ createdAt: new Date().toISOString(), ...args.data });
      }

      if (name === 'updateBooking') {
        Object.assign(
          bookings.find(({ id }) => id === args.id) ?? {},
          args.data,
        );
      }

      if (name === 'deleteBooking') {
        tables.bookings = bookings.filter(({ id }) => id !== args.id);
      }

      return { [name]: { id: args.id ?? args.data?.id ?? `${name}-id` } };
    },
  };

  return { client, mutations, tables };
};
