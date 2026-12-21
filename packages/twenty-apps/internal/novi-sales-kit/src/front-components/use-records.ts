import { useEffect, useState } from 'react';
import { createRecordClient } from '../utils/record-client';

type Selection = Record<string, unknown>;

type ConnectionPage<TNode> = {
  edges?: { node: TNode }[];
  pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
};

export type RecordsState<TNode> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; records: TNode[] };

const PAGE_SIZE = 200;

export const fetchRecords = async <TNode,>(
  objectNamePlural: string,
  args: Selection,
  node: Selection,
  maxPages: number,
): Promise<TNode[]> => {
  const client = createRecordClient();
  const records: TNode[] = [];
  let after: string | undefined;

  for (let page = 0; page < maxPages; page++) {
    const result = await client.query({
      [objectNamePlural]: {
        __args: { ...args, first: PAGE_SIZE, ...(after ? { after } : {}) },
        edges: { node },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    });
    const connection = result[objectNamePlural] as
      | ConnectionPage<TNode>
      | null
      | undefined;

    records.push(...(connection?.edges ?? []).map((edge) => edge.node));

    if (!connection?.pageInfo?.hasNextPage || !connection.pageInfo.endCursor) {
      break;
    }

    after = connection.pageInfo.endCursor;
  }

  return records;
};

// args and node must be module-level constants: they are effect dependencies.
export const useRecords = <TNode,>(
  objectNamePlural: string,
  args: Selection,
  node: Selection,
  maxPages: number,
): RecordsState<TNode> => {
  const [state, setState] = useState<RecordsState<TNode>>({
    status: 'loading',
  });

  useEffect(() => {
    let isCancelled = false;

    fetchRecords<TNode>(objectNamePlural, args, node, maxPages)
      .then((records) => {
        if (!isCancelled) {
          setState({ status: 'loaded', records });
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [objectNamePlural, args, node, maxPages]);

  return state;
};
