import { beforeEach, describe, expect, it, vi } from 'vitest';
import { assignNewDeals, assignNewLeads } from '../assign-new-records';
import { type RecordClient } from '../record-client';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({
  memberClient: undefined as unknown,
  applicationClient: undefined as unknown,
}));

vi.mock('../record-client', () => ({
  createRecordClient: () => mocks.memberClient,
  createApplicationRecordClient: () => mocks.applicationClient,
}));

const forbiddenClient: RecordClient = {
  query: async () => {
    throw new Error('Forbidden');
  },
  mutation: async () => {
    throw new Error('Forbidden');
  },
};

const setUp = () => {
  const memory = createInMemoryRecordClient({
    leads: [{ id: 'record', ownerId: null }],
    opportunities: [{ id: 'record', ownerId: null }],
    rotationMembers: [
      {
        id: 'rotation-anna',
        memberId: 'anna',
        isActive: true,
        forLeads: true,
        forDeals: true,
      },
    ],
  });

  return memory;
};

const created = (createdBy?: { workspaceMemberId: string }) =>
  ({
    events: [{ properties: { after: { id: 'record', createdBy } } }],
  }) as never;

describe('assigning new records', () => {
  beforeEach(() => {
    mocks.memberClient = forbiddenClient;
    mocks.applicationClient = forbiddenClient;
  });

  it('hands out turns without any rights of the triggering member', async () => {
    const { client, store } = setUp();

    mocks.applicationClient = client;

    await assignNewLeads(created());
    await assignNewDeals(created());

    expect(store.leads[0].ownerId).toBe('anna');
    expect(store.opportunities[0].ownerId).toBe('anna');
    expect(store.rotationMembers[0]).toMatchObject({
      leadsAssigned: 1,
      dealsAssigned: 1,
    });
  });

  it('leaves a record created by hand with its creator', async () => {
    const { client, store } = setUp();

    mocks.memberClient = client;

    await assignNewLeads(created({ workspaceMemberId: 'ben' }));

    expect(store.leads[0].ownerId).toBe('ben');
    expect(store.rotationMembers[0].leadsAssigned).toBeUndefined();
  });
});
