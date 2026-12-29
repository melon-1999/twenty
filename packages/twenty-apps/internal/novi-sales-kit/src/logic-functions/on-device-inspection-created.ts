import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import {
  INSPECTION_RESULT,
  INSPECTION_TYPE,
  INSPECTION_TYPE_LABEL,
} from '../objects/device-inspection.object';
import { fetchAllPages } from '../utils/next-activity';
import {
  createApplicationRecordClient,
  type RecordClient,
} from '../utils/record-client';

type InspectionSnapshot = {
  name?: string | null;
  deviceId?: string | null;
  inspectionDate?: string | null;
  inspectionType?: string | null;
  result?: string | null;
  deletedAt?: string | null;
};

const toIsoDay = (value: string | null | undefined): string =>
  (value ?? '').slice(0, 10);

export const buildInspectionName = ({
  inspectionType,
  inspectionDate,
}: InspectionSnapshot): string =>
  [
    INSPECTION_TYPE_LABEL[inspectionType ?? ''] ?? 'Prüfung',
    toIsoDay(inspectionDate).split('-').reverse().join('.'),
  ].join(' ');

const hasRelevantChange = (
  before: InspectionSnapshot | undefined,
  after: InspectionSnapshot | undefined,
): boolean =>
  before?.result !== after?.result ||
  before?.inspectionType !== after?.inspectionType ||
  before?.deviceId !== after?.deviceId ||
  Boolean(before?.deletedAt) !== Boolean(after?.deletedAt) ||
  toIsoDay(before?.inspectionDate) !== toIsoDay(after?.inspectionDate);

const isPassedStk = (inspection: InspectionSnapshot | undefined): boolean =>
  inspection?.inspectionType === INSPECTION_TYPE.STK &&
  inspection.result === INSPECTION_RESULT.PASSED &&
  !inspection.deletedAt;

const fetchLatestPassedStkDay = async (
  client: RecordClient,
  deviceId: string,
): Promise<string> => {
  const inspections = await fetchAllPages<InspectionSnapshot>(
    client,
    'deviceInspections',
    {
      and: [
        { deviceId: { eq: deviceId } },
        { inspectionType: { eq: INSPECTION_TYPE.STK } },
        { result: { eq: INSPECTION_RESULT.PASSED } },
      ],
    },
    { inspectionDate: true },
    { throwOnTruncate: true },
  );

  return inspections.reduce((latest, { inspectionDate }) => {
    const day = toIsoDay(inspectionDate);

    return day > latest ? day : latest;
  }, '');
};

// The date only goes back when it came from the changed inspection. Anything
// else was typed by hand, for example from an old protocol.
const syncDevice = async (
  client: RecordClient,
  deviceId: string,
  replacedDay: string,
): Promise<void> => {
  const result = await client.query({
    device: {
      __args: { filter: { id: { eq: deviceId } } },
      id: true,
      lastInspectionDate: true,
      purchaseDate: true,
    },
  });
  const device = result.device as
    | { lastInspectionDate?: string | null; purchaseDate?: string | null }
    | null
    | undefined;

  if (!device) {
    return;
  }

  const currentDay = toIsoDay(device.lastInspectionDate);
  const latestDay = await fetchLatestPassedStkDay(client, deviceId);
  const isOutdated =
    latestDay > currentDay ||
    (latestDay < currentDay && currentDay === replacedDay);

  if (!isOutdated) {
    return;
  }

  await client.mutation({
    updateDevice: {
      __args: {
        id: deviceId,
        data: {
          lastInspectionDate: latestDay || null,
          // on-device-changed has no date left to compute this one from.
          ...(!latestDay && !device.purchaseDate
            ? { nextInspectionDate: null }
            : {}),
        },
      },
      id: true,
    },
  });
};

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<InspectionSnapshot>>,
): Promise<void> => {
  const client = createApplicationRecordClient();

  for (const { properties, recordId } of batch.events) {
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    if (hasRelevantChange(before, after)) {
      const previousDeviceId = isPassedStk(before) ? before?.deviceId : null;
      const currentDeviceId = isPassedStk(after) ? after?.deviceId : null;

      for (const deviceId of new Set([previousDeviceId, currentDeviceId])) {
        if (deviceId) {
          await syncDevice(
            client,
            deviceId,
            deviceId === previousDeviceId
              ? toIsoDay(before?.inspectionDate)
              : '',
          );
        }
      }
    }

    if (after?.inspectionDate && !after.deletedAt && !after.name?.trim()) {
      await client.mutation({
        updateDeviceInspection: {
          __args: { id: recordId, data: { name: buildInspectionName(after) } },
          id: true,
        },
      });
    }
  }
};

// Records added in a table start out empty and get their values one by one, so
// listening to the creation alone would miss most of them.
export default defineLogicFunction({
  universalIdentifier: '325d8ffb-b7bf-49f8-9d67-f83c25db6496',
  name: 'on-device-inspection-created',
  description:
    'Keeps the last inspection of a device in line with its passed STK inspections.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'deviceInspection.*',
    batchMode: true,
  },
  handler,
});
