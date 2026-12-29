import { describe, expect, it, vi } from 'vitest';
import { createServiceDeal } from '../create-service-deal';
import { createDeviceWorkspace } from './create-device-workspace';

const SERVICE_PIPELINE = {
  id: 'service',
  name: 'Service & Prüfung',
  key: 'ABCD1234',
  stages: 'Anfrage, Termin',
};

const setUp = (pipelines = [SERVICE_PIPELINE]) =>
  createDeviceWorkspace({
    pipelines,
    devices: [
      {
        id: 'first',
        name: 'Liege 1',
        companyId: 'berg',
        company: { name: 'Praxis Berg' },
        personId: 'mia',
        companyLocationId: 'main',
      },
      {
        id: 'second',
        name: 'Liege 2',
        companyId: 'berg',
        company: { name: 'Praxis Berg' },
        personId: 'ben',
        companyLocationId: 'main',
      },
      { id: 'other', name: 'Liege 3', companyId: 'tal', personId: 'eva' },
      { id: 'private', name: 'Liege 4', companyId: null, personId: 'tom' },
      { id: 'private-2', name: 'Liege 5', companyId: null, personId: 'uli' },
    ],
    opportunities: [],
    opportunityDevices: [],
  });

describe('createServiceDeal', () => {
  it('puts one device into the first stage of the service pipeline', async () => {
    const { client, store } = setUp();

    expect(await createServiceDeal(client, ['first'])).toEqual({
      status: 'created',
      opportunityId: 'opportunities-1',
    });
    expect(store.opportunities).toEqual([
      {
        id: 'opportunities-1',
        name: 'Service: Praxis Berg, Liege 1',
        stage: 'PL_ABCD1234_ANFRAGE',
        pipelineId: 'service',
        companyId: 'berg',
        pointOfContactId: 'mia',
        locationId: 'main',
        deviceId: 'first',
      },
    ]);
  });

  it('covers several devices of a customer', async () => {
    const { client, store } = setUp();

    await createServiceDeal(client, ['first', 'second']);

    expect(store.opportunities[0]).toMatchObject({
      name: 'Service: Praxis Berg, 2 Geräte',
      pointOfContactId: null,
      locationId: 'main',
    });
    expect(store.opportunityDevices.map(({ deviceId }) => deviceId)).toEqual([
      'first',
      'second',
    ]);
  });

  it.each([[[]], [[{ ...SERVICE_PIPELINE, key: '' }]]])(
    'falls back to the standard pipeline',
    async (pipelines) => {
      const { client, store } = setUp(pipelines);

      await createServiceDeal(client, ['first']);

      expect(store.opportunities[0]).toMatchObject({
        stage: 'NEW',
        pipelineId: null,
      });
    },
  );

  it('creates nothing when a selected device is missing', async () => {
    const { client, mutationNames } = setUp();

    await expect(createServiceDeal(client, ['first', 'gone'])).rejects.toThrow(
      'not found',
    );
    expect(mutationNames).toEqual([]);
  });

  it('accepts a device that is selected twice', async () => {
    const { client, store } = setUp();

    await createServiceDeal(client, ['first', 'first']);

    expect(store.opportunityDevices).toHaveLength(1);
  });

  it.each([false, true])(
    'removes the deal and reports the link error, removal fails: %s',
    async (isRemovalFailing) => {
      const { client } = setUp();
      const { mutation } = client;
      const deletedIds: unknown[] = [];

      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      client.mutation = async (selection) => {
        if (selection.createOpportunityDevices) {
          throw new Error('link failed');
        }

        if (selection.deleteOpportunity) {
          deletedIds.push(
            (selection.deleteOpportunity as { __args: { id: string } }).__args
              .id,
          );

          if (isRemovalFailing) {
            throw new Error('offline');
          }

          return {};
        }

        return mutation(selection);
      };

      await expect(createServiceDeal(client, ['first'])).rejects.toThrow(
        'link failed',
      );
      expect(deletedIds).toEqual(['opportunities-1']);
      vi.restoreAllMocks();
    },
  );

  it.each([[['first', 'other']], [['private', 'private-2']]])(
    'does not mix customers: %s',
    async (deviceIds) => {
      const { client, mutationNames } = setUp();

      expect(await createServiceDeal(client, deviceIds)).toEqual({
        status: 'several-customers',
      });
      expect(mutationNames).toEqual([]);
    },
  );
});
