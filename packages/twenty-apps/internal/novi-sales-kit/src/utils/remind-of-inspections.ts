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

  for (const group of groups) {
    const task = await client.mutation({
      createTask: { __args: { data: buildInspectionTask(group, now) }, id: true },
    });
    const taskId = (task.createTask as { id?: string } | undefined)?.id;

    if (!taskId) {
      continue;
    }

    const [{ companyId, personId }] = group;
    const targets: Record<string, string>[] = [
      ...(companyId ? [{ targetCompanyId: companyId }] : []),
      ...(!companyId && personId ? [{ targetPersonId: personId }] : []),
      ...group.map((device) => ({ targetDeviceId: device.id })),
    ];

    for (const target of targets) {
      await client.mutation({
        createTaskTarget: { __args: { data: { taskId, ...target } }, id: true },
      });
    }

    for (const device of group) {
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
  }

  return groups.length;
};
