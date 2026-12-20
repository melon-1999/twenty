import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WebPushSubscriptionEntity } from 'src/engine/core-modules/web-push/web-push-subscription.entity';
import { WebPushModule } from 'src/engine/core-modules/web-push/web-push.module';
import { WorkspaceCacheModule } from 'src/engine/workspace-cache/workspace-cache.module';
import { TaskReminderCronCommand } from 'src/modules/task/task-reminder/crons/commands/task-reminder.cron.command';
import { TaskReminderCronJob } from 'src/modules/task/task-reminder/crons/jobs/task-reminder.cron.job';
import { TaskReminderJob } from 'src/modules/task/task-reminder/jobs/task-reminder.job';

@Module({
  imports: [
    TypeOrmModule.forFeature([WebPushSubscriptionEntity]),
    WebPushModule,
    WorkspaceCacheModule,
  ],
  providers: [TaskReminderCronCommand, TaskReminderCronJob, TaskReminderJob],
  exports: [TaskReminderCronCommand],
})
export class TaskReminderModule {}
