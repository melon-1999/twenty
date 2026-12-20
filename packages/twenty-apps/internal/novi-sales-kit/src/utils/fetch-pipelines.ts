import { type PipelineSnapshot } from './pipeline-stages';
import { type RecordClient } from './record-client';

export const fetchPipelines = async (
  client: RecordClient,
): Promise<PipelineSnapshot[]> => {
  const result = await client.query({
    pipelines: {
      __args: { first: 200 },
      edges: {
        node: { id: true, name: true, stages: true, key: true, viewId: true },
      },
    },
  });
  const edges = (
    result.pipelines as { edges?: { node: PipelineSnapshot }[] } | undefined
  )?.edges;

  return (edges ?? []).map((edge) => edge.node);
};
