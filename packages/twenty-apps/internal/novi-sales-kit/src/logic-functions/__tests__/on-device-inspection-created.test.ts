import { describe, expect, it, vi } from 'vitest';
import { createDeviceWorkspace } from '../../utils/__tests__/create-device-workspace';
import onDeviceInspectionCreated from '../on-device-inspection-created';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('../../utils/record-client', () => ({
  createApplicationRecordClient: () => mocks.client,
}));

const PASSED = {
  deviceId: 'device',
  inspectionDate: '2026-12-01',
  inspectionType: 'STK',
  result: 'PASSED',
};

const run = async (
  after: Record<string, unknown>,
  before?: Record<string, unknown>,
  lastInspectionDate: string | null = '2025-12-01',
) => {
  const workspace = createDeviceWorkspace({
    devices: [{ id: 'device', lastInspectionDate }],
    deviceInspections: [{ id: 'inspection', ...after }],
  });

  mocks.client = workspace.client;
  await onDeviceInspectionCreated.config.handler(
    {
      events: [
        {
          recordId: 'inspection',
          properties: { after, ...(before ? { before } : {}) },
        },
      ],
    } as never,
    {} as never,
  );

  return {
    lastInspectionDate: workspace.store.devices[0].lastInspectionDate,
    name: workspace.store.deviceInspections[0].name,
    mutationNames: workspace.mutationNames,
  };
};

describe('on-device-inspection-created', () => {
  it('moves the device on and names the inspection', async () => {
    expect(await run(PASSED)).toMatchObject({
      lastInspectionDate: '2026-12-01',
      name: 'STK 01.12.2026',
    });
  });

  it('works for the first inspection of a device', async () => {
    expect((await run(PASSED, undefined, null)).lastInspectionDate).toBe(
      '2026-12-01',
    );
  });

  it('reacts when the result is filled in later', async () => {
    expect(
      (await run(PASSED, { ...PASSED, result: null })).lastInspectionDate,
    ).toBe('2026-12-01');
  });

  it.each([
    { result: 'DEFECTS' },
    { result: 'LOCKED' },
    { inspectionType: 'REPAIR' },
    { inspectionType: 'MAINTENANCE' },
    { inspectionType: null },
    { result: null },
    { inspectionDate: null },
    { inspectionDate: '2024-12-01' },
    { deviceId: null },
    { deletedAt: '2026-12-02' },
  ])('leaves the device alone for %o', async (change) => {
    expect((await run({ ...PASSED, ...change })).lastInspectionDate).toBe(
      '2025-12-01',
    );
  });

  it('reacts when the type is corrected to STK', async () => {
    expect(
      (await run(PASSED, { ...PASSED, inspectionType: 'REPAIR' }))
        .lastInspectionDate,
    ).toBe('2026-12-01');
  });

  it('does nothing when only the notes change', async () => {
    const inspection = { ...PASSED, name: 'STK' };

    expect(
      (await run({ ...inspection, notes: 'ok' }, inspection)).mutationNames,
    ).toEqual([]);
  });
});

describe('on-device-inspection-created for corrected inspections', () => {
  const OLDER = { ...PASSED, id: 'older', inspectionDate: '2025-06-01' };

  const change = async ({
    before = PASSED,
    after,
    others = [OLDER],
    device = {},
  }: {
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
    others?: (Record<string, unknown> & { id: string })[];
    device?: Record<string, unknown>;
  }) => {
    const { client, store } = createDeviceWorkspace({
      devices: [
        {
          id: 'device',
          lastInspectionDate: '2026-12-01',
          purchaseDate: '2024-01-01',
          nextInspectionDate: '2027-12-01',
          ...device,
        },
        { id: 'second', lastInspectionDate: null },
      ],
      deviceInspections: [
        ...others,
        ...(after ? [{ id: 'inspection', ...after }] : []),
      ],
    });

    mocks.client = client;
    await onDeviceInspectionCreated.config.handler(
      {
        events: [
          {
            recordId: 'inspection',
            properties: { before, ...(after ? { after } : {}) },
          },
        ],
      } as never,
      {} as never,
    );

    return store.devices;
  };

  it.each([
    ['deleted', { ...PASSED, deletedAt: '2026-12-02' }],
    ['destroyed', undefined],
    ['changed to defects', { ...PASSED, result: 'DEFECTS' }],
    ['changed to a repair', { ...PASSED, inspectionType: 'REPAIR' }],
    ['left without a date', { ...PASSED, inspectionDate: null }],
  ])('goes back to the previous STK when one is %s', async (_, after) => {
    const [device] = await change({ after });

    expect(device.lastInspectionDate).toBe('2025-06-01');
    expect(device.nextInspectionDate).toBe('2027-12-01');
  });

  it('follows a date that is corrected to an earlier day', async () => {
    const [device] = await change({
      after: { ...PASSED, inspectionDate: '2026-02-01' },
    });

    expect(device.lastInspectionDate).toBe('2026-02-01');
  });

  it('updates both devices when the inspection is moved', async () => {
    const [device, second] = await change({
      after: { ...PASSED, deviceId: 'second' },
    });

    expect(device.lastInspectionDate).toBe('2025-06-01');
    expect(second.lastInspectionDate).toBe('2026-12-01');
  });

  it('keeps a date that was typed by hand', async () => {
    const [device] = await change({
      device: { lastInspectionDate: '2026-12-15' },
    });

    expect(device.lastInspectionDate).toBe('2026-12-15');
  });

  it('ignores repairs and deleted inspections when going back', async () => {
    const [device] = await change({
      others: [
        OLDER,
        {
          ...OLDER,
          id: 'repair',
          inspectionType: 'REPAIR',
          inspectionDate: '2026-05-01',
        },
        {
          ...OLDER,
          id: 'deleted',
          deletedAt: '2026-05-02',
          inspectionDate: '2026-05-01',
        },
      ],
    });

    expect(device.lastInspectionDate).toBe('2025-06-01');
  });

  it('clears the next inspection only without a purchase date', async () => {
    const [withPurchase] = await change({ others: [] });
    const [withoutPurchase] = await change({
      others: [],
      device: { purchaseDate: null },
    });

    expect(withPurchase).toMatchObject({
      lastInspectionDate: null,
      nextInspectionDate: '2027-12-01',
    });
    expect(withoutPurchase).toMatchObject({
      lastInspectionDate: null,
      nextInspectionDate: null,
    });
  });
});
