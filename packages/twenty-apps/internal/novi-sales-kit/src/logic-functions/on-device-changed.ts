import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { type DeviceSnapshot } from '../utils/device-inspection';
import { createRecordClient } from '../utils/record-client';
import { updateDevice } from '../utils/update-device';

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<DeviceSnapshot>>,
): Promise<void> => {
  const client = createRecordClient();

  for (const event of batch.events) {
    const { properties } = event;
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;

    if (after && !after.deletedAt) {
      await updateDevice(client, event.recordId, before, after);
    }
  }
};

export default defineLogicFunction({
  universalIdentifier: 'c373faa9-872a-49fd-8ecb-5bae983e3e09',
  name: 'on-device-changed',
  description:
    'Names a new device after product and serial number and computes its next inspection.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'device.*',
    batchMode: true,
  },
  handler,
});
