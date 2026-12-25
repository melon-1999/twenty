import { Logger, Scope } from '@nestjs/common';

import { msg } from '@lingui/core/macro';
import { isNonEmptyString } from '@sniptt/guards';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';
import {
  And,
  IsNull,
  LessThan,
  MoreThan,
  MoreThanOrEqual,
  Not,
  Or,
} from 'typeorm';

import { I18nService } from 'src/engine/core-modules/i18n/i18n.service';
import { Process } from 'src/engine/core-modules/message-queue/decorators/process.decorator';
import { Processor } from 'src/engine/core-modules/message-queue/decorators/processor.decorator';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { WebPushService } from 'src/engine/core-modules/web-push/services/web-push.service';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { WorkspaceOrmManager } from 'src/engine/twenty-orm/workspace-orm.manager';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { type TaskWorkspaceEntity } from 'src/modules/task/standard-objects/task.workspace-entity';

export type TaskReminderJobData = {
  workspaceId: string;
  windowStart: string;
  windowEnd: string;
};

const DONE_TASK_STATUS = 'DONE';
const TASK_PAGE_SIZE = 500;

@Processor({
  queueName: MessageQueue.webPushQueue,
  scope: Scope.REQUEST,
})
export class TaskReminderJob {
  private readonly logger = new Logger(TaskReminderJob.name);

  constructor(
    private readonly workspaceOrmManager: WorkspaceOrmManager,
    private readonly workspaceCacheService: WorkspaceCacheService,
    private readonly webPushService: WebPushService,
    private readonly i18nService: I18nService,
  ) {}

  @Process(TaskReminderJob.name)
  async handle({
    workspaceId,
    windowStart,
    windowEnd,
  }: TaskReminderJobData): Promise<void> {
    let lastTaskId: string | undefined;
    let dueTasks: TaskWorkspaceEntity[];

    do {
      dueTasks = await this.findDueTasksPage({
        workspaceId,
        windowStart: new Date(windowStart),
        windowEnd: new Date(windowEnd),
        lastTaskId,
      });

      if (dueTasks.length === 0) {
        return;
      }

      await this.sendReminders({ workspaceId, dueTasks });

      lastTaskId = dueTasks[dueTasks.length - 1].id;
    } while (dueTasks.length === TASK_PAGE_SIZE);
  }

  private async sendReminders({
    workspaceId,
    dueTasks,
  }: {
    workspaceId: string;
    dueTasks: TaskWorkspaceEntity[];
  }): Promise<void> {
    const { flatWorkspaceMemberMaps } =
      await this.workspaceCacheService.getOrRecompute(workspaceId, [
        'flatWorkspaceMemberMaps',
      ]);
    const assignees = dueTasks.map(
      (task) => flatWorkspaceMemberMaps.byId[task.assigneeId ?? ''],
    );
    const webPushSubscriptionsByUserId =
      await this.webPushService.findWebPushSubscriptionsByUserId({
        workspaceId,
        userIds: [
          ...new Set(
            assignees.filter(isDefined).map((assignee) => assignee.userId),
          ),
        ],
      });

    for (const [index, task] of dueTasks.entries()) {
      const assignee = assignees[index];
      const webPushSubscriptions = isDefined(assignee)
        ? webPushSubscriptionsByUserId[assignee.userId]
        : undefined;

      if (
        !isDefined(assignee) ||
        isDefined(assignee.deletedAt) ||
        !isNonEmptyArray(webPushSubscriptions)
      ) {
        continue;
      }

      const i18n = this.i18nService.getI18nInstance(assignee.locale);

      try {
        await this.webPushService.sendNotification({
          workspaceId,
          userId: assignee.userId,
          webPushSubscriptions,
          notification: {
            title: i18n._(msg`Task due`),
            body: isNonEmptyString(task.title)
              ? task.title
              : i18n._(msg`Untitled task`),
            url: `/object/task/${task.id}`,
            tag: `task-reminder-${task.id}`,
            renotify: false,
          },
        });
      } catch (error) {
        this.logger.warn(
          `Could not send the reminder of task ${task.id} in workspace ${workspaceId}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }

  // Pages by id instead of offset: a task completed between two pages would
  // shift the offset and skip another one.
  private async findDueTasksPage({
    workspaceId,
    windowStart,
    windowEnd,
    lastTaskId,
  }: {
    workspaceId: string;
    windowStart: Date;
    windowEnd: Date;
    lastTaskId: string | undefined;
  }): Promise<TaskWorkspaceEntity[]> {
    return this.workspaceOrmManager.executeInWorkspaceContext(
      async () =>
        this.workspaceOrmManager
          .getRepositoryWithoutPermissionChecks<TaskWorkspaceEntity>('task')
          .find({
            where: {
              dueAt: And(MoreThanOrEqual(windowStart), LessThan(windowEnd)),
              // A plain Not() would also drop tasks without a status.
              status: Or(IsNull(), Not(DONE_TASK_STATUS)),
              assigneeId: Not(IsNull()),
              ...(isDefined(lastTaskId) && { id: MoreThan(lastTaskId) }),
            },
            order: { id: 'ASC' },
            take: TASK_PAGE_SIZE,
          }),
      buildSystemAuthContext(workspaceId),
    );
  }
}
