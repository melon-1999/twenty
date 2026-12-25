import { enqueueSnackbar } from 'twenty-sdk/front-component';
import { createRecordClient } from '../utils/record-client';
import { buildCloseFailureMessage } from './widget-messages';

export const closeOpportunities = async ({
  recordIds,
  data,
  locale,
  successMessage,
  errorMessage,
}: {
  recordIds: string[];
  data: Record<string, string>;
  locale: string;
  successMessage: string;
  errorMessage: string;
}): Promise<void> => {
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

  if (failedCount === 0) {
    await enqueueSnackbar({ message: successMessage, variant: 'success' });

    return;
  }

  const succeededCount = recordIds.length - failedCount;

  await enqueueSnackbar({
    message:
      recordIds.length === 1
        ? errorMessage
        : buildCloseFailureMessage({ locale, succeededCount, failedCount }),
    variant: succeededCount > 0 ? 'warning' : 'error',
  });
};
