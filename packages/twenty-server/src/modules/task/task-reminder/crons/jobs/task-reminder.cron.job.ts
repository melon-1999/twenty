import { InjectRepository } from '@nestjs/typeorm';

import { WorkspaceActivationStatus } from 'twenty-shared/workspace';
import { isDefined } from 'twenty-shared/utils';
import { IsNull, Repository } from 'typeorm';

import { InjectCacheStorage } from 'src/engine/core-modules/cache-storage/decorators/cache-storage.decorator';
import { CacheStorageService } from 'src/engine/core-modules/cache-storage/services/cache-storage.service';
import { CacheStorageNamespace } from 'src/engine/core-modules/cache-storage/types/cache-storage-namespace.enum';
import { SentryCronMonitor } from 'src/engine/core-modules/cron/sentry-cron-monitor.decorator';
import { ExceptionHandlerService } from 'src/engine/core-modules/exception-handler/exception-handler.service';
import { InjectMessageQueue } from 'src/engine/core-modules/message-queue/decorators/message-queue.decorator';
import { Process } from 'src/engine/core-modules/message-queue/decorators/process.decorator';
import { Processor } from 'src/engine/core-modules/message-queue/decorators/processor.decorator';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { MessageQueueService } from 'src/engine/core-modules/message-queue/services/message-queue.service';
import { WebPushSubscriptionEntity } from 'src/engine/core-modules/web-push/web-push-subscription.entity';
import { TASK_REMINDER_CRON_PATTERN } from 'src/modules/task/task-reminder/constants/task-reminder-cron-pattern.constant';
import { TASK_REMINDER_WINDOW_END_CACHE_KEY } from 'src/modules/task/task-reminder/constants/task-reminder-window-end-cache-key.constant';
import {
  TaskReminderJob,
  type TaskReminderJobData,
} from 'src/modules/task/task-reminder/jobs/task-reminder.job';
import {
  computeTaskReminderWindow,
  type TaskReminderWindow,
} from 'src/modules/task/task-reminder/utils/compute-task-reminder-window.util';

@Processor(MessageQueue.cronQueue)
export class TaskReminderCronJob {
  constructor(
    // eslint-disable-next-line twenty/prefer-workspace-scoped-repository -- the cron looks across workspaces to find those with a subscription
    @InjectRepository(WebPushSubscriptionEntity)
    private readonly webPushSubscriptionRepository: Repository<WebPushSubscriptionEntity>,
    @InjectCacheStorage(CacheStorageNamespace.EngineWebPush)
    private readonly cacheStorageService: CacheStorageService,
    @InjectMessageQueue(MessageQueue.webPushQueue)
    private readonly messageQueueService: MessageQueueService,
    private readonly exceptionHandlerService: ExceptionHandlerService,
  ) {}

  @Process(TaskReminderCronJob.name)
  @SentryCronMonitor(TaskReminderCronJob.name, TASK_REMINDER_CRON_PATTERN)
  async handle(): Promise<void> {
    const now = new Date();
    const window = computeTaskReminderWindow({
      now,
      previousWindowEnd: await this.cacheStorageService.get<string>(
        TASK_REMINDER_WINDOW_END_CACHE_KEY,
      ),
    });

    if (isDefined(window) && !(await this.enqueueReminders(window))) {
      return;
    }

    await this.cacheStorageService.set(
      TASK_REMINDER_WINDOW_END_CACHE_KEY,
      now.toISOString(),
    );
  }

  // One failed workspace holds the window back for all of them: a repeated
  // reminder replaces the first one by its tag, a skipped one is lost.
  private async enqueueReminders({
    windowStart,
    windowEnd,
  }: TaskReminderWindow): Promise<boolean> {
    let isEveryWorkspaceEnqueued = true;

    for (const workspaceId of await this.findWorkspaceIdsWithSubscriptions()) {
      try {
        await this.messageQueueService.add<TaskReminderJobData>(
          TaskReminderJob.name,
          {
            workspaceId,
            windowStart: windowStart.toISOString(),
            windowEnd: windowEnd.toISOString(),
          },
          { workspaceId, isWorkspaceJob: true, retryLimit: 3 },
        );
      } catch (error) {
        isEveryWorkspaceEnqueued = false;
        this.exceptionHandlerService.captureExceptions([error], {
          workspace: { id: workspaceId },
        });
      }
    }

    return isEveryWorkspaceEnqueued;
  }

  // Only a workspace with a subscribed browser can receive anything, which
  // keeps this run free for every other workspace.
  private async findWorkspaceIdsWithSubscriptions(): Promise<string[]> {
    const webPushSubscriptions = await this.webPushSubscriptionRepository.find({
      select: { workspaceId: true },
      where: {
        workspace: {
          deletedAt: IsNull(),
          activationStatus: WorkspaceActivationStatus.ACTIVE,
        },
      },
    });

    return [
      ...new Set(webPushSubscriptions.map(({ workspaceId }) => workspaceId)),
    ];
  }
}
