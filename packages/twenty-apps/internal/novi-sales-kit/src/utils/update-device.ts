import {
  buildDeviceName,
  type DeviceSnapshot,
  planNextInspectionDate,
} from './device-inspection';
import { type RecordClient } from './record-client';

const fetchProductName = async (
  client: RecordClient,
  productId: string,
): Promise<string | undefined> => {
  const result = await client.query({
    products: {
      __args: { filter: { id: { eq: productId } }, first: 1 },
      edges: { node: { name: true } },
    },
  });

  return (
    result.products as { edges?: { node: { name?: string } }[] } | undefined
  )?.edges?.[0]?.node.name;
};

export const updateDevice = async (
  client: RecordClient,
  deviceId: string,
  before: DeviceSnapshot | undefined,
  after: DeviceSnapshot,
): Promise<void> => {
  const data: Record<string, string> = {};
  const nextInspectionDate = planNextInspectionDate(before, after);

  if (nextInspectionDate) {
    data.nextInspectionDate = nextInspectionDate;
  }

  if (!after.name?.trim() && (after.productId || after.serialNumber)) {
    const name = buildDeviceName(
      after.productId
        ? await fetchProductName(client, after.productId)
        : undefined,
      after.serialNumber,
    );

    if (name) {
      data.name = name;
    }
  }

  if (Object.keys(data).length > 0) {
    await client.mutation({
      updateDevice: { __args: { id: deviceId, data }, id: true },
    });
  }
};
