import { MetadataApiClient } from 'twenty-client-sdk/metadata';

export type MetadataField = {
  id: string;
  name: string;
  label: string;
  type: string;
  options?: unknown;
};

export type MetadataObject = {
  id: string;
  nameSingular: string;
  fieldsList?: MetadataField[];
};

export type MetadataClient = {
  query: (
    selection: Record<string, unknown>,
  ) => Promise<Record<string, unknown>>;
  mutation: (selection: Record<string, unknown>) => Promise<unknown>;
};

export const createMetadataClient = (): MetadataClient =>
  new MetadataApiClient() as unknown as MetadataClient;

export const fetchMetadataObjects = async (
  client: MetadataClient,
): Promise<MetadataObject[]> => {
  const result = await client.query({
    objects: {
      __args: { paging: { first: 500 }, filter: {} },
      edges: {
        node: {
          id: true,
          nameSingular: true,
          fieldsList: {
            id: true,
            name: true,
            label: true,
            type: true,
            options: true,
          },
        },
      },
    },
  });
  const connection = result.objects as
    | { edges?: { node: MetadataObject }[] }
    | undefined;

  return (connection?.edges ?? []).map((edge) => edge.node);
};
