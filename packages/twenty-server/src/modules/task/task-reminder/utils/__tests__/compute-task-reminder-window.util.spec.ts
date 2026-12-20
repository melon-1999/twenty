import { computeTaskReminderWindow } from 'src/modules/task/task-reminder/utils/compute-task-reminder-window.util';

describe('computeTaskReminderWindow', () => {
  const now = new Date('2026-12-20T10:00:00.000Z');

  it('should cover the time since the previous run', () => {
    expect(
      computeTaskReminderWindow({
        now,
        previousWindowEnd: '2026-12-20T09:55:00.000Z',
      }),
    ).toEqual({
      windowStart: new Date('2026-12-20T09:55:00.000Z'),
      windowEnd: now,
    });
  });

  it('should not reach further back than one hour after an outage', () => {
    expect(
      computeTaskReminderWindow({
        now,
        previousWindowEnd: '2026-12-19T10:00:00.000Z',
      }),
    ).toEqual({
      windowStart: new Date('2026-12-20T09:00:00.000Z'),
      windowEnd: now,
    });
  });

  it('should send nothing on the first run', () => {
    expect(
      computeTaskReminderWindow({ now, previousWindowEnd: undefined }),
    ).toBeNull();
  });

  it('should send nothing when the previous run is not in the past', () => {
    expect(
      computeTaskReminderWindow({
        now,
        previousWindowEnd: '2026-12-20T10:00:00.000Z',
      }),
    ).toBeNull();
  });
});
