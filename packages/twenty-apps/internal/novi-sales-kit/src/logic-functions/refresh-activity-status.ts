import { defineLogicFunction } from 'twenty-sdk/define';
import { ACTIVITY_STATUS } from '../utils/activity-status';
import { fetchAllPages } from '../utils/next-activity';
import { createRecordClient } from '../utils/record-client';

// Nothing changes on the deal when a planned activity passes its due date,
// so no event fires and the status has to be checked on a clock.
const handler = async (): Promise<void> => {
  const client = createRecordClient();
  const overdueDeals = await fetchAllPages<{ id: string }>(
    client,
    'opportunities',
    {
      and: [
        { activityStatus: { eq: ACTIVITY_STATUS.PLANNED } },
        { nextActivityAt: { lt: new Date().toISOString() } },
      ],
    },
    { id: true },
  );

  for (const deal of overdueDeals) {
    await client.mutation({
      updateOpportunity: {
        __args: {
          id: deal.id,
          data: { activityStatus: ACTIVITY_STATUS.OVERDUE },
        },
        id: true,
      },
    });
  }
};

export default defineLogicFunction({
  universalIdentifier: '194047ac-27bb-458f-9e77-4da784bb4cd9',
  name: 'refresh-activity-status',
  description: 'Marks deals whose planned activity is past its due date.',
  timeoutSeconds: 120,
  cronTriggerSettings: { pattern: '*/15 * * * *' },
  handler,
});
