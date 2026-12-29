import { enqueueSnackbar } from 'twenty-sdk/front-component';
import { createRecordClient } from '../utils/record-client';
import { buildCloseFailureMessage } from './widget-messages';

export type CloseOpportunitiesResult = {
  succeededCount: number;
  failedCount: number;
};

type CloseOpportunitiesArgs = {
  recordIds: string[];
  data: Record<string, string>;
  locale: string;
  successMessage: string;
  errorMessage: string;
};

export const closeOpportunitiesWithResult = async ({
  recordIds,
  data,
  locale,
  successMessage,
  errorMessage,
}: CloseOpportunitiesArgs): Promise<CloseOpportunitiesResult> => {
  const client = createRecordClient();
  let failedCount = 0;

  for (const recordId of recordIds) {
    try {
      await client.mutation({
        updateOpportunity: {
          __args: { id: recordId, data },
          id: true,
        },
      });
    } catch {
      failedCount++;
    }
  }

  const succeededCount = recordIds.length - failedCount;

  if (failedCount === 0) {
    await enqueueSnackbar({ message: successMessage, variant: 'success' });

    return { succeededCount, failedCount };
  }

  await enqueueSnackbar({
    message:
      recordIds.length === 1
        ? errorMessage
        : buildCloseFailureMessage({ locale, succeededCount, failedCount }),
    variant: succeededCount > 0 ? 'warning' : 'error',
  });

  return { succeededCount, failedCount };
};

export const closeOpportunities = async (
  args: CloseOpportunitiesArgs,
): Promise<void> => {
  await closeOpportunitiesWithResult(args);
};
