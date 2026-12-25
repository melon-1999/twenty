import { describe, expect, it } from 'vitest';
import { deleteOldNotifications } from '../notifications';
import { createFakeRecordClient } from './create-fake-record-client';
import { matches } from './create-sequence-workspace';

describe('deleteOldNotifications', () => {
  it('should delete every old notification for good, in batches', async () => {
    const ids = Array.from({ length: 250 }, (_, index) => `old-${index}`);
    const { client, mutations } = createFakeRecordClient({
      records: { salesNotifications: () => ids.map((id) => ({ id })) },
    });

    expect(await deleteOldNotifications(client, new Date())).toBe(250);
    expect(new Set(mutations.map(({ name }) => name))).toEqual(
      new Set(['destroySalesNotifications']),
    );
    expect(
      mutations.flatMap(
        ({ args }) =>
          (args as { filter?: { id: { in: string[] } } }).filter?.id.in,
      ),
    ).toEqual(ids);
  });

  it('should count from the reading, and from the creation only while unread', async () => {
    const now = new Date('2026-12-20T00:00:00.000Z');
    const daysAgo = (days: number) =>
      new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
    const notifications = [
      { id: 'read-long-ago', createdAt: daysAgo(40), readAt: daysAgo(31) },
      { id: 'old-read-yesterday', createdAt: daysAgo(91), readAt: daysAgo(1) },
      { id: 'read-recently', createdAt: daysAgo(40), readAt: daysAgo(29) },
      { id: 'old-unread', createdAt: daysAgo(91), readAt: null },
      { id: 'unread', createdAt: daysAgo(89), readAt: null },
    ];
    const { client, mutations } = createFakeRecordClient({
      records: {
        salesNotifications: ({ filter = {} }) =>
          notifications.filter((notification) => matches(notification, filter)),
      },
    });

    expect(await deleteOldNotifications(client, now)).toBe(2);
    expect(mutations[0].args).toEqual({
      filter: { id: { in: ['read-long-ago', 'old-unread'] } },
    });
  });
});
