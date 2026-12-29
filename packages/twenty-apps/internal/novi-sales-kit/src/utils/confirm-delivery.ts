import { DEVICE_STATUS } from '../objects/device.object';
import { buildDeviceName } from './device-inspection';
import { fetchAllPages } from './next-activity';
import { DEAL_STATUS } from './opportunity-stages';
import { type RecordClient } from './record-client';
import { scheduleDeliveryFollowUp } from './sales-automations';

const MAX_DEVICE_ID_ATTEMPTS = 5;
const ID_CHUNK_SIZE = 200;
const LARGE_QUANTITY = 20;
const SHIPPING_PATTERN =
  /(^|[^a-zäöüß])(an|aus)?liefer(ung|kosten|pauschale|service)|versand|fracht|spedition|transport(kosten|pauschale)|\bporto\b|\bshipping\b|\bdelivery\b/i;

type DealNode = {
  id: string;
  name: string | null;
  dealStatus: string | null;
  ownerId: string | null;
  companyId: string | null;
  pointOfContactId: string | null;
  locationId: string | null;
  promisedDeliveryDate: string | null;
  actualDeliveryDate: string | null;
};

type LineItemNode = {
  id: string;
  name: string | null;
  quantity: number | null;
  isOptional: boolean | null;
  productId: string | null;
  product: { name: string | null; code: string | null } | null;
};

type EquipmentPriceNode = {
  baseProductId: string | null;
  optionProductId: string | null;
};

type DeviceNode = {
  id: string;
  name: string | null;
  serialNumber: string | null;
  deletedAt: string | null;
};

export type DeliveryUnit = {
  id: string;
  productName: string;
  isPreselected: boolean;
  createdDevice: { id: string; serialNumber: string | null } | null;
};

type PlannedUnit = Omit<DeliveryUnit, 'createdDevice'> & {
  createdDevice: DeviceNode | null;
  productId: string | null;
  freeDeviceId: string | undefined;
};

export type DeliveryDraft = {
  isWon: boolean;
  promisedDeliveryDate: string | null;
  actualDeliveryDate: string | null;
  units: DeliveryUnit[];
};

export type DeliveryInput = {
  deliveryDate: string;
  devices: { unitId: string; serialNumber: string }[];
};

const addToHexSegment = (segment: string, amount: number): string =>
  ((parseInt(segment, 16) + amount) % 16 ** segment.length)
    .toString(16)
    .padStart(segment.length, '0');

// Front components run without node:crypto and crypto.subtle, so repeatable
// ids are counted up from the id of the source record instead of hashed.
export const buildDerivedUuid = (
  sourceId: string,
  unitNumber: number,
  attempt = 0,
): string => {
  const [first, second, ...rest] = sourceId.split('-');

  return [
    addToHexSegment(first, unitNumber),
    addToHexSegment(second, attempt),
    ...rest,
  ].join('-');
};

export const isShippingItem = (
  ...names: (string | null | undefined)[]
): boolean => names.some((name) => name && SHIPPING_PATTERN.test(name));

const countUnits = (quantity: number | null): number =>
  Math.max(Math.floor(quantity ?? 1), 0);

const fetchDeal = async (
  client: RecordClient,
  opportunityId: string,
): Promise<DealNode | undefined> => {
  const result = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      id: true,
      name: true,
      dealStatus: true,
      ownerId: true,
      companyId: true,
      pointOfContactId: true,
      locationId: true,
      promisedDeliveryDate: true,
      actualDeliveryDate: true,
    },
  });

  return (result.opportunity as DealNode | null | undefined) ?? undefined;
};

const fetchByIdChunks = async <TNode>(
  client: RecordClient,
  objectNamePlural: string,
  ids: string[],
  buildFilter: (idChunk: string[]) => Record<string, unknown>,
  node: Record<string, unknown>,
): Promise<TNode[]> => {
  const records: TNode[] = [];

  for (let start = 0; start < ids.length; start += ID_CHUNK_SIZE) {
    records.push(
      ...(await fetchAllPages<TNode>(
        client,
        objectNamePlural,
        buildFilter(ids.slice(start, start + ID_CHUNK_SIZE)),
        node,
        { throwOnTruncate: true },
      )),
    );
  }

  return records;
};

const fetchProductRoles = async (
  client: RecordClient,
  productIds: string[],
): Promise<{ baseIds: Set<string | null>; optionIds: Set<string | null> }> => {
  const equipmentPrices = await fetchByIdChunks<EquipmentPriceNode>(
    client,
    'equipmentPrices',
    productIds,
    (idChunk) => ({
      or: [
        { optionProductId: { in: idChunk } },
        { baseProductId: { in: idChunk } },
      ],
    }),
    { baseProductId: true, optionProductId: true },
  );

  return {
    baseIds: new Set(equipmentPrices.map(({ baseProductId }) => baseProductId)),
    optionIds: new Set(
      equipmentPrices.map(({ optionProductId }) => optionProductId),
    ),
  };
};

// A deleted device still occupies its id, so creating it again moves on to
// the next one.
const planUnits = async (
  client: RecordClient,
  opportunityId: string,
): Promise<PlannedUnit[]> => {
  const lineItems = await fetchAllPages<LineItemNode>(
    client,
    'lineItems',
    { opportunityId: { eq: opportunityId } },
    {
      id: true,
      name: true,
      quantity: true,
      isOptional: true,
      productId: true,
      product: { name: true, code: true },
    },
    { orderBy: [{ createdAt: 'AscNullsLast' }], throwOnTruncate: true },
  );
  const { baseIds, optionIds } = await fetchProductRoles(client, [
    ...new Set(lineItems.flatMap(({ productId }) => productId ?? [])),
  ]);
  const isDeviceItem = ({
    name,
    quantity,
    isOptional,
    productId,
    product,
  }: LineItemNode): boolean => {
    if (
      productId === null ||
      isOptional === true ||
      isShippingItem(name, product?.name, product?.code)
    ) {
      return false;
    }

    return (
      baseIds.has(productId) ||
      (!optionIds.has(productId) && countUnits(quantity) < LARGE_QUANTITY)
    );
  };
  const units = lineItems.flatMap((lineItem) =>
    Array.from({ length: countUnits(lineItem.quantity) }, (_, index) => ({
      deviceIds: Array.from({ length: MAX_DEVICE_ID_ATTEMPTS }, (__, attempt) =>
        buildDerivedUuid(lineItem.id, index + 1, attempt),
      ),
      productId: lineItem.productId,
      productName: lineItem.product?.name || lineItem.name || '',
      isPreselected: isDeviceItem(lineItem),
    })),
  );

  const devices = new Map(
    (
      await fetchByIdChunks<DeviceNode>(
        client,
        'devices',
        units.flatMap(({ deviceIds }) => deviceIds),
        (idChunk) => ({
          and: [
            { id: { in: idChunk } },
            {
              or: [
                { deletedAt: { is: 'NULL' } },
                { deletedAt: { is: 'NOT_NULL' } },
              ],
            },
          ],
        }),
        { id: true, name: true, serialNumber: true, deletedAt: true },
      )
    ).map((device) => [device.id, device]),
  );

  return units.map(({ deviceIds, ...unit }) => ({
    ...unit,
    id: deviceIds[0],
    createdDevice:
      deviceIds
        .flatMap((deviceId) => devices.get(deviceId) ?? [])
        .find(({ deletedAt }) => !deletedAt) ?? null,
    freeDeviceId: deviceIds.find((deviceId) => !devices.has(deviceId)),
  }));
};

export const fetchDeliveryDraft = async (
  client: RecordClient,
  opportunityId: string,
): Promise<DeliveryDraft | undefined> => {
  const deal = await fetchDeal(client, opportunityId);

  if (!deal) {
    return undefined;
  }

  return {
    isWon: deal.dealStatus === DEAL_STATUS.WON,
    promisedDeliveryDate: deal.promisedDeliveryDate,
    actualDeliveryDate: deal.actualDeliveryDate,
    units: (await planUnits(client, opportunityId)).map(
      ({ id, productName, isPreselected, createdDevice }) => ({
        id,
        productName,
        isPreselected,
        createdDevice: createdDevice
          ? { id: createdDevice.id, serialNumber: createdDevice.serialNumber }
          : null,
      }),
    ),
  };
};

const fetchDefaultLocationId = async (
  client: RecordClient,
  companyId: string,
): Promise<string | null> => {
  const result = await client.query({
    companyLocations: {
      __args: {
        filter: {
          and: [{ companyId: { eq: companyId } }, { isDefault: { eq: true } }],
        },
        first: 1,
      },
      edges: { node: { id: true } },
    },
  });

  return (
    (
      result.companyLocations as
        | { edges?: { node: { id: string } }[] }
        | null
        | undefined
    )?.edges?.[0]?.node.id ?? null
  );
};

const linkDevices = async (
  client: RecordClient,
  opportunityId: string,
  devices: { id: string; name: string | null }[],
): Promise<void> => {
  const links = await fetchAllPages<{ deviceId: string | null }>(
    client,
    'opportunityDevices',
    { opportunityId: { eq: opportunityId } },
    { deviceId: true },
    { throwOnTruncate: true },
  );
  const linkedIds = new Set(links.map(({ deviceId }) => deviceId));

  for (const { id: deviceId, name } of devices) {
    if (!linkedIds.has(deviceId)) {
      await client.mutation({
        createOpportunityDevice: {
          __args: { data: { name, opportunityId, deviceId } },
          id: true,
        },
      });
    }
  }
};

// Safe to run again: devices that exist already are kept, so a run that broke
// off is completed and a partial delivery can be followed by the rest.
export const confirmDelivery = async (
  client: RecordClient,
  opportunityId: string,
  { deliveryDate, devices }: DeliveryInput,
): Promise<number> => {
  const deal = await fetchDeal(client, opportunityId);

  if (!deal || deal.dealStatus !== DEAL_STATUS.WON) {
    throw new Error('Only a won deal can be delivered');
  }

  const serialNumbers = new Map(
    devices.map(({ unitId, serialNumber }) => [unitId, serialNumber.trim()]),
  );
  const units = await planUnits(client, opportunityId);
  const newUnits = units.filter(
    ({ id, createdDevice }) => !createdDevice && serialNumbers.has(id),
  );
  const companyLocationId =
    deal.locationId ??
    (deal.companyId && newUnits.length > 0
      ? await fetchDefaultLocationId(client, deal.companyId)
      : null);
  const deliveredDevices: { id: string; name: string | null }[] = units.flatMap(
    ({ createdDevice }) => createdDevice ?? [],
  );

  for (const { id, productId, productName, freeDeviceId } of newUnits) {
    if (!freeDeviceId) {
      throw new Error(`No free id left for a device of unit ${id}`);
    }

    const serialNumber = serialNumbers.get(id) ?? '';
    const name = buildDeviceName(productName, serialNumber);

    await client.mutation({
      createDevice: {
        __args: {
          data: {
            id: freeDeviceId,
            name,
            serialNumber,
            productId,
            companyId: deal.companyId,
            personId: deal.pointOfContactId,
            companyLocationId,
            purchaseDate: deliveryDate,
            status: DEVICE_STATUS.IN_USE,
          },
        },
        id: true,
      },
    });
    deliveredDevices.push({ id: freeDeviceId, name });
  }

  await linkDevices(client, opportunityId, deliveredDevices);
  await client.mutation({
    updateOpportunity: {
      __args: { id: opportunityId, data: { actualDeliveryDate: deliveryDate } },
      id: true,
    },
  });
  await scheduleDeliveryFollowUp(
    client,
    deal,
    deliveryDate,
    buildDerivedUuid(opportunityId, 1),
  );

  return newUnits.length;
};
