import { enqueueSnackbar } from 'twenty-sdk/front-component';
import { createRecordClient } from '../utils/record-client';

export const closeOpportunities = async ({
  recordIds,
  data,
  successMessage,
  errorMessage,
}: {
  recordIds: string[];
  data: Record<string, string>;
  successMessage: string;
  errorMessage: string;
}): Promise<void> => {
  try {
    const client = createRecordClient();

    for (const recordId of recordIds) {
      await client.mutation({
        updateOpportunity: {
          __args: { id: recordId, data },
          id: true,
        },
      });
    }

    await enqueueSnackbar({ message: successMessage, variant: 'success' });
  } catch {
    await enqueueSnackbar({ message: errorMessage, variant: 'error' });
  }
};
