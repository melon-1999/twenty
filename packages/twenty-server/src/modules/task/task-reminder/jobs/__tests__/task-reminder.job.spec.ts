import { Test } from '@nestjs/testing';

import { type FindManyOptions, type FindOptionsWhere } from 'typeorm';

import { I18nService } from 'src/engine/core-modules/i18n/i18n.service';
import { WebPushService } from 'src/engine/core-modules/web-push/services/web-push.service';
import { WorkspaceOrmManager } from 'src/engine/twenty-orm/workspace-orm.manager';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { type TaskWorkspaceEntity } from 'src/modules/task/standard-objects/task.workspace-entity';
import { TaskReminderJob } from 'src/modules/task/task-reminder/jobs/task-reminder.job';

const JOB_DATA = {
  workspaceId: 'workspace-id',
  windowStart: '2026-12-20T09:55:00.000Z',
  windowEnd: '2026-12-20T10:00:00.000Z',
};

const buildTasks = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `task-${String(index).padStart(5, '0')}`,
    title: `Task ${index}`,
    assigneeId: 'member-id',
  }));

const createJob = async (tasks: ReturnType<typeof buildTasks>) => {
  const sendNotification = jest.fn().mockResolvedValue(undefined);
  const find = jest.fn(
    async ({ where, take }: FindManyOptions<TaskWorkspaceEntity>) => {
      const { id } = where as FindOptionsWhere<TaskWorkspaceEntity>;
      const lastTaskId = (id as { value: string } | undefined)?.value ?? '';

      return tasks.filter((task) => task.id > lastTaskId).slice(0, take);
    },
  );

  const testingModule = await Test.createTestingModule({
    providers: [
      TaskReminderJob,
      {
        provide: WorkspaceOrmManager,
        useValue: {
          executeInWorkspaceContext: (callback: () => unknown) => callback(),
          getRepositoryWithoutPermissionChecks: () => ({ find }),
        },
      },
      {
        provide: WorkspaceCacheService,
        useValue: {
          getOrRecompute: jest.fn().mockResolvedValue({
            flatWorkspaceMemberMaps: {
              byId: {
                'member-id': {
                  userId: 'user-id',
                  locale: 'en',
                  deletedAt: null,
                },
              },
            },
          }),
        },
      },
      {
        provide: WebPushService,
        useValue: {
          findWebPushSubscriptionsByUserId: jest
            .fn()
            .mockResolvedValue({ 'user-id': [{ id: 'subscription-id' }] }),
          sendNotification,
        },
      },
      {
        provide: I18nService,
        useValue: { getI18nInstance: () => ({ _: () => 'translated' }) },
      },
    ],
  }).compile();

  return {
    job: await testingModule.resolve(TaskReminderJob),
    find,
    getRemindedTaskTitles: () =>
      sendNotification.mock.calls.map(
        ([{ notification }]) => notification.body,
      ),
    sendNotification,
  };
};

describe('TaskReminderJob', () => {
  it.each([1, 500, 1201])(
    'should remind about each of %i due tasks exactly once',
    async (taskCount) => {
      const tasks = buildTasks(taskCount);
      const { job, getRemindedTaskTitles } = await createJob(tasks);

      await job.handle(JOB_DATA);

      expect(getRemindedTaskTitles()).toEqual(tasks.map(({ title }) => title));
    },
  );

  it('should send nothing when no task is due', async () => {
    const { job, find, getRemindedTaskTitles } = await createJob([]);

    await job.handle(JOB_DATA);

    expect(find).toHaveBeenCalledTimes(1);
    expect(getRemindedTaskTitles()).toEqual([]);
  });

  it('should go on with the next tasks when a notification fails', async () => {
    const { job, getRemindedTaskTitles, sendNotification } = await createJob(
      buildTasks(3),
    );

    sendNotification.mockRejectedValueOnce(new Error('Push service down'));

    await job.handle(JOB_DATA);

    expect(getRemindedTaskTitles()).toEqual(['Task 0', 'Task 1', 'Task 2']);
  });
});
