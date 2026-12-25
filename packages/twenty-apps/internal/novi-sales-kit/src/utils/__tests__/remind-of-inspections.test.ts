import { describe, expect, it } from 'vitest';
import { isUuid } from '../is-uuid';
import {
  buildInspectionTaskId,
  type DueDevice,
  remindOfInspections,
} from '../remind-of-inspections';
import {
  createFakeRecordClient,
  idsInFilter,
} from './create-fake-record-client';

const NOW = new Date('2026-12-20T05:30:00.000Z');

const buildDevice = (id: string, nextInspectionDate: string): DueDevice => ({
  id,
  name: id,
  nextInspectionDate,
  inspectionRemindedForDate: null,
  companyId: 'company',
  company: { name: 'Praxis Nord', accountOwnerId: 'owner' },
  personId: null,
  person: null,
  createdBy: null,
});

type Task = { id: string; status: string; deletedAt: string | null };
type Target = Record<string, string>;

// Applies the mutations, so a second run sees what the first one left behind.
const createWorkspace = (devices: DueDevice[]) => {
  const tasks: Task[] = [];
  const targets: Target[] = [];
  let mutationsUntilFailure = Infinity;
  const { client } = createFakeRecordClient({
    records: {
      devices: () => devices.map((device) => ({ ...device })),
      tasks: ({ filter }) => {
        const ids = idsInFilter(filter, 'id');

        return tasks.filter((task) => ids.includes(task.id));
      },
      taskTargets: ({ filter }) =>
        targets.filter((target) =>
          JSON.stringify(filter).includes(target.taskId),
        ),
    },
    onMutation: ({ name, args }) => {
      if (mutationsUntilFailure-- <= 0) {
        throw new Error('Timeout');
      }

      if (name === 'createTask') {
        if (tasks.some((task) => task.id === args.data?.id)) {
          throw new Error('Duplicate id');
        }

        tasks.push({ deletedAt: null, ...args.data } as Task);
      }

      if (name === 'createTaskTarget') {
        targets.push(args.data as Target);
      }

      if (name === 'updateDevice') {
        Object.assign(
          devices.find((device) => device.id === args.id) ?? {},
          args.data,
        );
      }
    },
  });

  return {
    devices,
    tasks,
    targets,
    run: () => remindOfInspections(client, NOW),
    failAfter: (count: number) => {
      mutationsUntilFailure = count;
    },
  };
};

describe('buildInspectionTaskId', () => {
  it('should be a stable id per device and date', () => {
    const id = buildInspectionTaskId(buildDevice('a', '2027-01-10'));

    expect(isUuid(id)).toBe(true);
    expect(
      buildInspectionTaskId(buildDevice('a', '2027-01-10T00:00:00Z')),
    ).toBe(id);
    expect(buildInspectionTaskId(buildDevice('b', '2027-01-10'))).not.toBe(id);
    expect(buildInspectionTaskId(buildDevice('a', '2028-01-10'))).not.toBe(id);
  });
});

describe('remindOfInspections', () => {
  it('should create one task per customer and only once', async () => {
    const workspace = createWorkspace([
      buildDevice('a', '2027-01-10'),
      buildDevice('b', '2027-01-12'),
    ]);

    expect(await workspace.run()).toBe(1);
    expect(await workspace.run()).toBe(0);
    expect(workspace.tasks).toHaveLength(1);
    expect(workspace.targets).toHaveLength(3);
  });

  // One task, three targets and two marks: six writes in total.
  it.each([1, 2, 3, 4, 5])(
    'should finish the same task after a run that broke off after %i writes',
    async (writeCount) => {
      const workspace = createWorkspace([
        buildDevice('a', '2027-01-10'),
        buildDevice('b', '2027-01-12'),
      ]);

      workspace.failAfter(writeCount);
      await expect(workspace.run()).rejects.toThrow('Timeout');
      workspace.failAfter(Infinity);
      // An earlier device that shows up in between must not hide the task.
      workspace.devices.push(buildDevice('c', '2027-01-05'));
      await workspace.run();

      expect(workspace.tasks).toHaveLength(1);
      expect(
        workspace.targets.map((target) => target.targetDeviceId ?? 'company'),
      ).toEqual(expect.arrayContaining(['company', 'a', 'b', 'c']));
      expect(workspace.targets).toHaveLength(4);
      expect(
        workspace.devices.every(
          (device) =>
            device.inspectionRemindedForDate === device.nextInspectionDate,
        ),
      ).toBe(true);
    },
  );

  it('should give a device its own task when the unfinished one is closed', async () => {
    const workspace = createWorkspace([buildDevice('a', '2027-01-10')]);

    workspace.failAfter(3);
    await expect(workspace.run()).rejects.toThrow('Timeout');
    workspace.failAfter(Infinity);
    workspace.tasks[0].status = 'DONE';
    workspace.devices.push(buildDevice('b', '2027-01-10'));

    expect(await workspace.run()).toBe(1);
    expect(workspace.tasks).toHaveLength(2);
    expect(workspace.targets[workspace.targets.length - 1]).toMatchObject({
      targetDeviceId: 'b',
    });
  });
});
