import { createHash } from 'node:crypto';
import { DEVICE_STATUS } from '../objects/device.object';
import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';

export const REMINDER_LEAD_DAYS = 30;

const DAYS_TO_ARRANGE = 7;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export type DueDevice = {
  id: string;
  name: string | null;
  nextInspectionDate: string;
  inspectionRemindedForDate: string | null;
  companyId: string | null;
  company: { name: string | null; accountOwnerId: string | null } | null;
  personId: string | null;
  person: { name: { firstName: string; lastName: string } | null } | null;
  createdBy: { workspaceMemberId: string | null } | null;
};

const toIsoDay = (value: string): string => value.slice(0, 10);

const formatGermanDate = (isoDate: string): string =>
  toIsoDay(isoDate).split('-').reverse().join('.');

const customerName = ({ company, person }: DueDevice): string =>
  company?.name ||
  [person?.name?.firstName, person?.name?.lastName].filter(Boolean).join(' ');

// One visit covers every device of a customer, so they share one task.
export const groupDevicesByCustomer = (devices: DueDevice[]): DueDevice[][] => {
  const groups = new Map<string, DueDevice[]>();

  for (const device of devices) {
    const key = device.companyId ?? device.personId ?? device.id;

    groups.set(key, [...(groups.get(key) ?? []), device]);
  }

  return [...groups.values()].map((group) =>
    [...group].sort((first, second) =>
      first.nextInspectionDate.localeCompare(second.nextInspectionDate),
    ),
  );
};

export const buildInspectionTask = (devices: DueDevice[], now: Date) => {
  const [first] = devices;
  const customer = customerName(first);
  const deviceText =
    devices.length === 1 ? first.name || 'Gerät' : `${devices.length} Geräte`;
  const subject = customer ? `${customer}, ${deviceText}` : deviceText;
  const dueAt = Math.max(
    now.getTime(),
    Math.min(
      now.getTime() + DAYS_TO_ARRANGE * DAY_IN_MS,
      new Date(toIsoDay(first.nextInspectionDate)).getTime(),
    ),
  );

  return {
    title: `Prüftermin vereinbaren: ${subject}, fällig ${formatGermanDate(first.nextInspectionDate)}`,
    status: 'TODO',
    dueAt: new Date(dueAt).toISOString(),
    assigneeId:
      first.company?.accountOwnerId ??
      devices.find((device) => device.createdBy?.workspaceMemberId)?.createdBy
        ?.workspaceMemberId ??
      null,
  };
};

// A run that broke off before the devices were marked finds its own task
// again under this id instead of creating a second one.
export const buildInspectionTaskId = (
  device: Pick<DueDevice, 'id' | 'nextInspectionDate'>,
): string => {
  const hash = createHash('sha256')
    .update(`inspection:${device.id}:${toIsoDay(device.nextInspectionDate)}`)
    .digest('hex');

  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `5${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
};

type InspectionTask = {
  id: string;
  status: string | null;
  deletedAt: string | null;
};

type InspectionTaskTarget = {
  targetCompanyId?: string | null;
  targetPersonId?: string | null;
  targetDeviceId?: string | null;
};

const INCLUDING_DELETED = {
  or: [{ deletedAt: { is: 'NULL' } }, { deletedAt: { is: 'NOT_NULL' } }],
};

const linkTask = async (
  client: RecordClient,
  taskId: string,
  devices: DueDevice[],
  existingTargets: InspectionTaskTarget[],
): Promise<void> => {
  const [{ companyId, personId }] = devices;
  const targets: InspectionTaskTarget[] = [
    ...(companyId ? [{ targetCompanyId: companyId }] : []),
    ...(!companyId && personId ? [{ targetPersonId: personId }] : []),
    ...devices.map((device) => ({ targetDeviceId: device.id })),
  ];
  const missingTargets = targets.filter(
    (target) =>
      !existingTargets.some(
        (existing) =>
          (target.targetCompanyId &&
            existing.targetCompanyId === target.targetCompanyId) ||
          (target.targetPersonId &&
            existing.targetPersonId === target.targetPersonId) ||
          (target.targetDeviceId &&
            existing.targetDeviceId === target.targetDeviceId),
      ),
  );

  for (const target of missingTargets) {
    await client.mutation({
      createTaskTarget: { __args: { data: { taskId, ...target } }, id: true },
    });
  }
};

// The device that gave the task its id comes last: as long as it is unmarked,
// the next run finds the task again.
const markReminded = async (
  client: RecordClient,
  taskId: string,
  devices: DueDevice[],
): Promise<void> => {
  const isTaskOwner = (device: DueDevice) =>
    buildInspectionTaskId(device) === taskId;

  for (const device of [
    ...devices.filter((candidate) => !isTaskOwner(candidate)),
    ...devices.filter(isTaskOwner),
  ]) {
    await client.mutation({
      updateDevice: {
        __args: {
          id: device.id,
          data: {
            inspectionRemindedForDate: toIsoDay(device.nextInspectionDate),
          },
        },
        id: true,
      },
    });
  }
};

// Returns the number of tasks created.
const remindOfGroup = async (
  client: RecordClient,
  group: DueDevice[],
  now: Date,
): Promise<number> => {
  const [existingTask] = await fetchAllPages<InspectionTask>(
    client,
    'tasks',
    {
      and: [
        { id: { in: group.map(buildInspectionTaskId) } },
        INCLUDING_DELETED,
      ],
    },
    { id: true, status: true, deletedAt: true },
  );

  if (!existingTask) {
    const taskId = buildInspectionTaskId(group[0]);

    await client.mutation({
      createTask: {
        __args: { data: { id: taskId, ...buildInspectionTask(group, now) } },
        id: true,
      },
    });
    await linkTask(client, taskId, group, []);
    await markReminded(client, taskId, group);

    return 1;
  }

  const existingTargets = await fetchAllPages<InspectionTaskTarget>(
    client,
    'taskTargets',
    { and: [{ taskId: { eq: existingTask.id } }, INCLUDING_DELETED] },
    { targetCompanyId: true, targetPersonId: true, targetDeviceId: true },
  );

  if (!existingTask.deletedAt && existingTask.status !== 'DONE') {
    await linkTask(client, existingTask.id, group, existingTargets);
    await markReminded(client, existingTask.id, group);

    return 0;
  }

  // Nobody looks at a closed task again, so devices that were never on it
  // still need one.
  const isCovered = (device: DueDevice) =>
    buildInspectionTaskId(device) === existingTask.id ||
    existingTargets.some((target) => target.targetDeviceId === device.id);
  const uncoveredDevices = group.filter((device) => !isCovered(device));

  await markReminded(client, existingTask.id, group.filter(isCovered));

  return uncoveredDevices.length > 0
    ? remindOfGroup(client, uncoveredDevices, now)
    : 0;
};

export const remindOfInspections = async (
  client: RecordClient,
  now: Date,
): Promise<number> => {
  const lastDay = new Date(now.getTime() + REMINDER_LEAD_DAYS * DAY_IN_MS)
    .toISOString()
    .slice(0, 10);
  const devices = await fetchAllPages<DueDevice>(
    client,
    'devices',
    {
      and: [
        { status: { eq: DEVICE_STATUS.IN_USE } },
        { nextInspectionDate: { lte: lastDay } },
      ],
    },
    {
      id: true,
      name: true,
      nextInspectionDate: true,
      inspectionRemindedForDate: true,
      companyId: true,
      company: { name: true, accountOwnerId: true },
      personId: true,
      person: { name: { firstName: true, lastName: true } },
      createdBy: { workspaceMemberId: true },
    },
  );
  const groups = groupDevicesByCustomer(
    devices.filter(
      (device) =>
        toIsoDay(device.inspectionRemindedForDate ?? '') !==
        toIsoDay(device.nextInspectionDate),
    ),
  );

  let created = 0;

  for (const group of groups) {
    created += await remindOfGroup(client, group, now);
  }

  return created;
};
