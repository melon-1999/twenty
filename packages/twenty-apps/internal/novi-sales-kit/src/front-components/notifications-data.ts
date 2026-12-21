import { createRecordClient } from '../utils/record-client';
import { fetchRecords } from './use-records';

export type NotificationItem = {
  id: string;
  name: string | null;
  body: string | null;
  kind: string | null;
  recordObject: string | null;
  recordId: string | null;
  readAt: string | null;
  createdAt: string;
};

const NOTIFICATION_PAGES = 2;

export const fetchNotifications = (
  memberId: string,
): Promise<NotificationItem[]> =>
  fetchRecords<NotificationItem>(
    'salesNotifications',
    {
      filter: { recipientId: { eq: memberId } },
      orderBy: [{ createdAt: 'DescNullsLast' }],
    },
    {
      id: true,
      name: true,
      body: true,
      kind: true,
      recordObject: true,
      recordId: true,
      readAt: true,
      createdAt: true,
    },
    NOTIFICATION_PAGES,
  );

export const markNotificationsRead = async (ids: string[]): Promise<void> => {
  if (ids.length === 0) {
    return;
  }

  await createRecordClient().mutation({
    updateSalesNotifications: {
      __args: {
        filter: { id: { in: ids } },
        data: { readAt: new Date().toISOString() },
      },
      id: true,
    },
  });
};
