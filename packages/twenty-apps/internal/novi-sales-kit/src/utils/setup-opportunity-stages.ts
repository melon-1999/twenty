import { MetadataApiClient } from 'twenty-client-sdk/metadata';
import { buildStageOptions, type StageOption } from './build-stage-options';

type ObjectsQueryResult = {
  objects?: {
    edges?: {
      node: {
        nameSingular?: string;
        fieldsList?: { id: string; name: string; options?: unknown }[];
      };
    }[];
  };
};

type MetadataClient = {
  query: (selection: Record<string, unknown>) => Promise<ObjectsQueryResult>;
  mutation: (selection: Record<string, unknown>) => Promise<unknown>;
};

export const setupOpportunityStages = async (): Promise<void> => {
  const client = new MetadataApiClient() as unknown as MetadataClient;
  const result = await client.query({
    objects: {
      __args: { paging: { first: 500 }, filter: {} },
      edges: {
        node: {
          nameSingular: true,
          fieldsList: { id: true, name: true, options: true },
        },
      },
    },
  });
  const stageField = result.objects?.edges
    ?.find((edge) => edge.node.nameSingular === 'opportunity')
    ?.node.fieldsList?.find((field) => field.name === 'stage');

  if (!stageField || !Array.isArray(stageField.options)) {
    return;
  }

  const options = buildStageOptions(stageField.options as StageOption[]);

  if (!options) {
    return;
  }

  await client.mutation({
    updateOneField: {
      __args: { input: { id: stageField.id, update: { options } } },
      id: true,
    },
  });
};
