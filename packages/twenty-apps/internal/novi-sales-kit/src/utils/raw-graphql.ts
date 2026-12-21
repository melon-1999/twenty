import { CoreApiClient } from 'twenty-client-sdk/core';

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
// selections over user-defined fields go out as plain GraphQL text.
export const createRawGraphqlClient = (): RawGraphqlClient => {
  const client = new CoreApiClient() as unknown as ExecutingClient;

  return {
    request: (query, variables) =>
      client.executeMutationOrThrow({ query, variables }),
  };
};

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
