import { describe, expect, it, vi } from 'vitest';
import { configureBed } from '../configure-bed';
import {
  buildDerivedUuid,
  confirmDelivery,
  fetchDeliveryDraft,
  isShippingItem,
} from '../confirm-delivery';
import { createDeviceWorkspace } from './create-device-workspace';

const DEAL_ID = '11111111-1111-4111-8111-111111111111';
const BED_LINE_ID = '22222222-2222-4222-8222-222222222222';
const SHIPPING_LINE_ID = '33333333-3333-4333-8333-333333333333';

const setUp = (deal: Record<string, unknown> = {}) =>
  createDeviceWorkspace({
    opportunities: [
      {
        id: DEAL_ID,
        name: 'Praxis Berg',
        dealStatus: 'WON',
        ownerId: 'anna',
        companyId: 'company',
        pointOfContactId: 'person',
        locationId: null,
        promisedDeliveryDate: null,
        actualDeliveryDate: null,
        ...deal,
      },
    ],
    lineItems: [
      {
        id: BED_LINE_ID,
        opportunityId: DEAL_ID,
        name: 'Liege',
        quantity: 2,
        productId: 'bed',
        product: { name: 'Therapieliege', code: 'TL-1' },
      },
      {
        id: SHIPPING_LINE_ID,
        opportunityId: DEAL_ID,
        name: null,
        quantity: 1,
        productId: 'shipping',
        product: { name: 'Lieferung pauschal', code: null },
      },
    ],
    companyLocations: [
      { id: 'side', companyId: 'company', isDefault: false },
      { id: 'main', companyId: 'company', isDefault: true },
    ],
    devices: [],
    opportunityDevices: [],
    tasks: [],
    taskTargets: [],
  });

const preselect = async (
  client: Parameters<typeof fetchDeliveryDraft>[0],
  serialNumber = '',
) =>
  ((await fetchDeliveryDraft(client, DEAL_ID))?.units ?? [])
    .filter((unit) => unit.isPreselected && !unit.createdDevice)
    .map(({ id }) => ({ unitId: id, serialNumber }));

const deliver = async (
  { client }: ReturnType<typeof setUp>,
  deliveryDate = '2027-01-10',
) =>
  confirmDelivery(client, DEAL_ID, {
    deliveryDate,
    devices: await preselect(client),
  });

describe('isShippingItem', () => {
  it.each(['Lieferung pauschal', 'Versandkosten', 'Anlieferung', 'Spedition'])(
    'recognizes %s',
    (name) => expect(isShippingItem(null, name)).toBe(true),
  );

  it.each(['Transportliege', 'Therapieliege', 'Lieferantenkissen', ''])(
    'keeps %s',
    (name) => expect(isShippingItem(name)).toBe(false),
  );
});

describe('buildDerivedUuid', () => {
  it('gives every unit and attempt its own valid id', () => {
    const ids = [1, 2].flatMap((unit) =>
      [0, 1].map((attempt) =>
        buildDerivedUuid('ffffffff-ffff-4fff-8fff-ffffffffffff', unit, attempt),
      ),
    );

    expect(new Set(ids).size).toBe(4);
    expect(ids[1]).toBe('00000000-0000-4fff-8fff-ffffffffffff');
  });
});

describe('fetchDeliveryDraft', () => {
  it('lists one unit per piece and leaves shipping, optional and free lines unticked', async () => {
    const workspace = setUp();

    workspace.store.lineItems.push(
      {
        id: '44444444-4444-4444-8444-444444444444',
        opportunityId: DEAL_ID,
        isOptional: true,
        productId: 'pillow',
        product: { name: 'Kissen' },
      },
      {
        id: '55555555-5555-4555-8555-555555555555',
        opportunityId: DEAL_ID,
        name: 'Sonderwunsch',
        productId: null,
        product: null,
      },
    );

    const draft = await fetchDeliveryDraft(workspace.client, DEAL_ID);

    expect(
      draft?.units.map(({ productName, isPreselected }) => [
        productName,
        isPreselected,
      ]),
    ).toEqual([
      ['Therapieliege', true],
      ['Therapieliege', true],
      ['Lieferung pauschal', false],
      ['Kissen', false],
      ['Sonderwunsch', false],
    ]);
  });
});

describe('fetchDeliveryDraft with equipment and large quantities', () => {
  const preselectedCount = async (
    quantity: number,
    equipmentPrices: { baseProductId: string; optionProductId: string }[],
  ) => {
    const { client, store } = setUp();

    store.lineItems = [{ ...store.lineItems[0], quantity }];
    store.equipmentPrices = equipmentPrices.map((price, index) => ({
      id: `price-${index}`,
      ...price,
    }));

    return (await preselect(client)).length;
  };

  it('leaves options unticked unless they are sold as a base product too', async () => {
    const asOption = { baseProductId: 'other', optionProductId: 'bed' };
    const asBase = { baseProductId: 'bed', optionProductId: 'pedal' };

    expect(await preselectedCount(2, [asOption])).toBe(0);
    expect(await preselectedCount(2, [asOption, asBase])).toBe(2);
  });

  it('ticks large quantities of base products only', async () => {
    expect(await preselectedCount(19, [])).toBe(19);
    expect(await preselectedCount(20, [])).toBe(0);
    expect(
      await preselectedCount(20, [
        { baseProductId: 'bed', optionProductId: 'pedal' },
      ]),
    ).toBe(20);
  });

  it('looks up at most 200 ids at once and still finds every device', async () => {
    const { client, store } = setUp();

    store.lineItems[0].quantity = 500;
    store.devices.push({
      id: buildDerivedUuid(BED_LINE_ID, 500),
      name: 'Liege',
      serialNumber: 'SN-500',
    });

    const query = vi.spyOn(client, 'query');
    const draft = await fetchDeliveryDraft(client, DEAL_ID);
    const idCounts = query.mock.calls.flatMap(([selection]) => {
      const devices = selection.devices as
        | { __args: { filter: { and: { id: { in: string[] } }[] } } }
        | undefined;

      return devices ? [devices.__args.filter.and[0].id.in.length] : [];
    });

    expect(Math.max(...idCounts)).toBe(200);
    expect(idCounts.reduce((sum, count) => sum + count, 0)).toBe(501 * 5);
    expect(draft?.units[499].createdDevice?.serialNumber).toBe('SN-500');
  });
});

describe('confirmDelivery', () => {
  it('creates only the bed of a configured bed with option and width', async () => {
    const workspace = setUp();
    const { client, store } = workspace;
    const euros = (amount: number) => ({
      amountMicros: amount * 1_000_000,
      currencyCode: 'EUR',
    });
    const baseProduct = { id: 'bed', name: 'Bobath', price: euros(1500) };
    const pedal = { id: 'pedal', name: 'Fußpedal' };
    const width = { id: 'w80', name: 'Liegenbreite 80 cm' };
    const equipmentPrices = [pedal, width].map((optionProduct) => ({
      id: `price-${optionProduct.id}`,
      baseProductId: 'bed',
      optionProductId: optionProduct.id,
      optionProduct,
      surcharge: euros(90),
    }));
    const { lineItems } = configureBed({
      opportunityId: DEAL_ID,
      baseProduct,
      equipmentPrices,
      selectedOptionIds: ['pedal'],
      width: '80 cm',
      frameColor: '',
      upholsteryColor: '',
      quantity: 1,
      delivery: { type: 'pickup' },
    });

    store.equipmentPrices = equipmentPrices;
    store.lineItems = lineItems.map((lineItem, index) => ({
      ...lineItem,
      id: `${index + 6}2222222-2222-4222-8222-222222222222`,
      product: { name: lineItem.name, code: null },
    }));

    expect(lineItems.map(({ productId }) => productId)).toEqual([
      'bed',
      'pedal',
      'w80',
    ]);
    expect(await deliver(workspace)).toBe(1);
    expect(store.devices.map(({ productId }) => productId)).toEqual(['bed']);

    const pedalUnit = (await fetchDeliveryDraft(client, DEAL_ID))?.units[1];

    await confirmDelivery(client, DEAL_ID, {
      deliveryDate: '2027-01-10',
      devices: [{ unitId: pedalUnit?.id ?? '', serialNumber: '' }],
    });
    expect(store.devices.map(({ productId }) => productId)).toEqual([
      'bed',
      'pedal',
    ]);
  });

  it('creates and links a device per unit, sets the date and plans the call', async () => {
    const { client, store } = setUp();
    const [first, second] = await preselect(client);

    const count = await confirmDelivery(client, DEAL_ID, {
      deliveryDate: '2027-01-10',
      devices: [{ ...first, serialNumber: ' SN-1 ' }, second],
    });

    expect(count).toBe(2);
    expect(store.devices).toEqual([
      {
        id: first.unitId,
        name: 'Therapieliege · SN-1',
        serialNumber: 'SN-1',
        productId: 'bed',
        companyId: 'company',
        personId: 'person',
        companyLocationId: 'main',
        purchaseDate: '2027-01-10',
        status: 'IN_USE',
      },
      expect.objectContaining({
        id: second.unitId,
        name: 'Therapieliege',
        serialNumber: '',
      }),
    ]);
    expect(store.opportunityDevices).toEqual([
      expect.objectContaining({
        opportunityId: DEAL_ID,
        deviceId: first.unitId,
      }),
      expect.objectContaining({
        opportunityId: DEAL_ID,
        deviceId: second.unitId,
      }),
    ]);
    expect(store.opportunities[0].actualDeliveryDate).toBe('2027-01-10');
    expect(store.tasks).toEqual([
      expect.objectContaining({
        title: 'Nachfragen, ob alles passt: Praxis Berg',
        assigneeId: 'anna',
        dueAt: new Date('2027-01-24T09:00:00').toISOString(),
      }),
    ]);
  });

  it('prefers the location of the deal', async () => {
    const workspace = setUp({ locationId: 'side' });

    await deliver(workspace);

    expect(workspace.store.devices[0].companyLocationId).toBe('side');
  });

  it('creates nothing twice and moves the open call when run again', async () => {
    const workspace = setUp();

    await deliver(workspace);

    expect(await deliver(workspace, '2027-01-12')).toBe(0);
    expect(workspace.store.devices).toHaveLength(2);
    expect(workspace.store.opportunityDevices).toHaveLength(2);
    expect(workspace.store.taskTargets).toHaveLength(1);
    expect(workspace.store.tasks).toEqual([
      expect.objectContaining({
        dueAt: new Date('2027-01-26T09:00:00').toISOString(),
      }),
    ]);
  });

  it.each(['createOpportunityDevice', 'createTaskTarget'])(
    'completes a run that broke off at %s',
    async (failingMutation) => {
      const workspace = setUp();

      workspace.hooks.beforeMutation = (name) => {
        if (name === failingMutation) {
          throw new Error('offline');
        }
      };
      await expect(deliver(workspace)).rejects.toThrow('offline');

      workspace.hooks.beforeMutation = undefined;
      await deliver(workspace);

      expect(workspace.store.devices).toHaveLength(2);
      expect(workspace.store.opportunityDevices).toHaveLength(2);
      expect(workspace.store.tasks).toHaveLength(1);
      expect(workspace.store.taskTargets).toHaveLength(1);
    },
  );

  it('creates a device again after it was deleted', async () => {
    const workspace = setUp();

    await deliver(workspace);
    workspace.store.devices[0].deletedAt = '2027-01-11';

    expect(await deliver(workspace)).toBe(1);
    expect(
      workspace.store.devices.filter(({ deletedAt }) => !deletedAt),
    ).toHaveLength(2);
  });

  it('moves the call planned at the win instead of adding a second one', async () => {
    const workspace = setUp();

    workspace.store.tasks.push({
      id: 'won-task',
      title: 'Nachfragen, ob alles passt: Alter Name',
      status: 'TODO',
      dueAt: '2027-02-20T09:00:00.000Z',
    });
    workspace.store.taskTargets.push({
      id: 'target',
      taskId: 'won-task',
      targetOpportunityId: DEAL_ID,
    });

    await deliver(workspace);

    expect(workspace.store.tasks).toEqual([
      expect.objectContaining({
        id: 'won-task',
        dueAt: new Date('2027-01-24T09:00:00').toISOString(),
      }),
    ]);
  });

  it.each([{ status: 'DONE' }, { deletedAt: '2027-01-20' }])(
    'does not bring back a call that is %o',
    async (change) => {
      const workspace = setUp();

      await deliver(workspace);
      Object.assign(workspace.store.tasks[0], change);
      const before = structuredClone(workspace.store.tasks);

      await deliver(workspace, '2027-01-12');

      expect(workspace.store.tasks).toEqual(before);
    },
  );

  it('refuses a deal that is not won', async () => {
    const workspace = setUp({ dealStatus: 'OPEN' });

    await expect(deliver(workspace)).rejects.toThrow();
    expect(workspace.mutationNames).toEqual([]);
  });
});
