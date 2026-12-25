import { describe, expect, it } from 'vitest';
import backfillOpportunityForecast from '../backfill-opportunity-forecast';
import deleteOldNotifications from '../delete-old-notifications';
import flagStaleDeals from '../flag-stale-deals';
import recomputeFormulaFields from '../recompute-formula-fields';
import recomputeSalesGoals from '../recompute-sales-goals';
import remindOfInspections from '../remind-of-inspections';
import rescoreAll from '../rescore-all';
import sendTaskReminders from '../send-task-reminders';
import setupDeals from '../setup-deals';

const JOBS_IN_ORDER = [
  setupDeals,
  backfillOpportunityForecast,
  recomputeFormulaFields,
  rescoreAll,
  recomputeSalesGoals,
  deleteOldNotifications,
  flagStaleDeals,
  remindOfInspections,
  sendTaskReminders,
];

describe('nightly schedules', () => {
  it('should start each job only after the previous one has timed out', () => {
    const jobs = JOBS_IN_ORDER.map(({ config }) => {
      const [minute, hour] = (config.cronTriggerSettings?.pattern ?? '')
        .split(' ')
        .map(Number);

      return {
        startsAt: (hour * 60 + minute) * 60,
        timeoutSeconds: config.timeoutSeconds ?? 0,
      };
    });

    for (const [index, job] of jobs.slice(1).entries()) {
      const previous = jobs[index];

      expect(job.startsAt).toBeGreaterThanOrEqual(
        previous.startsAt + previous.timeoutSeconds,
      );
    }
  });
});
