import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { CacheStorageNamespace } from 'src/engine/core-modules/cache-storage/types/cache-storage-namespace.enum';
import { ExceptionHandlerService } from 'src/engine/core-modules/exception-handler/exception-handler.service';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { getQueueToken } from 'src/engine/core-modules/message-queue/utils/get-queue-token.util';
import { WebPushSubscriptionEntity } from 'src/engine/core-modules/web-push/web-push-subscription.entity';
import { TASK_REMINDER_WINDOW_END_CACHE_KEY } from 'src/modules/task/task-reminder/constants/task-reminder-window-end-cache-key.constant';
import { TaskReminderCronJob } from 'src/modules/task/task-reminder/crons/jobs/task-reminder.cron.job';
import { TaskReminderJob } from 'src/modules/task/task-reminder/jobs/task-reminder.job';

const NOW = '2026-12-20T10:00:00.000Z';
const PREVIOUS_WINDOW_END = '2026-12-20T09:55:00.000Z';

describe('TaskReminderCronJob', () => {
  let cronJob: TaskReminderCronJob;
  let cache: Map<string, string>;
  const find = jest.fn();
  const add = jest.fn();
  const captureExceptions = jest.fn();

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(new Date(NOW));
    cache = new Map([
      [TASK_REMINDER_WINDOW_END_CACHE_KEY, PREVIOUS_WINDOW_END],
    ]);
    find
      .mockReset()
      .mockResolvedValue([
        { workspaceId: 'workspace-1' },
        { workspaceId: 'workspace-1' },
        { workspaceId: 'workspace-2' },
      ]);
    add.mockReset().mockResolvedValue(undefined);
    captureExceptions.mockReset();

    const testingModule = await Test.createTestingModule({
      providers: [
        TaskReminderCronJob,
        {
          provide: getRepositoryToken(WebPushSubscriptionEntity),
          useValue: { find },
        },
        {
          provide: CacheStorageNamespace.EngineWebPush,
          useValue: {
            get: async (key: string) => cache.get(key),
            set: async (key: string, value: string) => {
              cache.set(key, value);
            },
          },
        },
        {
          provide: getQueueToken(MessageQueue.webPushQueue),
          useValue: { add },
        },
        { provide: ExceptionHandlerService, useValue: { captureExceptions } },
      ],
    }).compile();

    cronJob = testingModule.get(TaskReminderCronJob);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should enqueue one job per workspace, then move the window on', async () => {
    add.mockImplementation(async () => {
      expect(cache.get(TASK_REMINDER_WINDOW_END_CACHE_KEY)).toBe(
        PREVIOUS_WINDOW_END,
      );
    });

    await cronJob.handle();

    expect(add.mock.calls).toEqual(
      ['workspace-1', 'workspace-2'].map((workspaceId) => [
        TaskReminderJob.name,
        { workspaceId, windowStart: PREVIOUS_WINDOW_END, windowEnd: NOW },
        { workspaceId, isWorkspaceJob: true, retryLimit: 3 },
      ]),
    );
    expect(cache.get(TASK_REMINDER_WINDOW_END_CACHE_KEY)).toBe(NOW);
  });

  it('should keep the window when the workspace lookup fails', async () => {
    find.mockRejectedValue(new Error('Database down'));

    await expect(cronJob.handle()).rejects.toThrow('Database down');

    expect(cache.get(TASK_REMINDER_WINDOW_END_CACHE_KEY)).toBe(
      PREVIOUS_WINDOW_END,
    );
  });

  it('should keep the window when a workspace could not be enqueued, but still serve the others', async () => {
    add.mockRejectedValueOnce(new Error('Queue down'));

    await cronJob.handle();

    expect(captureExceptions).toHaveBeenCalledTimes(1);
    expect(add).toHaveBeenCalledTimes(2);
    expect(cache.get(TASK_REMINDER_WINDOW_END_CACHE_KEY)).toBe(
      PREVIOUS_WINDOW_END,
    );
  });

  it('should only start the window on the first run', async () => {
    cache.clear();

    await cronJob.handle();

    expect(add).not.toHaveBeenCalled();
    expect(cache.get(TASK_REMINDER_WINDOW_END_CACHE_KEY)).toBe(NOW);
  });
});
