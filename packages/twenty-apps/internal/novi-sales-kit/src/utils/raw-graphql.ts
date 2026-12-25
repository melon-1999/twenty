import { createRecordClient, type RecordClient } from './record-client';

type Selection = Record<string, unknown>;

export type RawGraphqlClient = {
  request: (
    query: string,
    variables?: Record<string, unknown>,
  ) => Promise<Record<string, unknown>>;
};

type ExecutingClient = {
  executeMutationOrThrow: (operation: {
    query: string;
    variables?: Record<string, unknown>;
  }) => Promise<Record<string, unknown>>;
};

// The typed client rejects fields a team adds after the app was applied, so
// selections over user-defined fields go out as plain GraphQL text. Requests
// keep the rights of the client passed in.
export const toRawGraphqlClient = (client: RecordClient): RawGraphqlClient => {
  const executingClient = client as unknown as ExecutingClient;

  return {
    request: (query, variables) =>
      executingClient.executeMutationOrThrow({ query, variables }),
  };
};

export const createRawGraphqlClient = (): RawGraphqlClient =>
  toRawGraphqlClient(createRecordClient());

const formatArgument = (value: unknown): string =>
  typeof value === 'string' ? JSON.stringify(value) : String(value);

export const serializeSelection = (selection: Selection): string =>
  Object.entries(selection)
    .filter(([key, value]) => key !== '__args' && value !== false)
    .map(([key, value]) => {
      if (value === true) {
        return key;
      }

      const nested = value as Selection;
      const args = nested.__args as Record<string, unknown> | undefined;
      const argumentText = args
        ? `(${Object.entries(args)
            .map(([name, argument]) => `${name}: ${formatArgument(argument)}`)
            .join(', ')})`
        : '';

      return `${key}${argumentText} { ${serializeSelection(nested)} }`;
    })
    .join(' ');
