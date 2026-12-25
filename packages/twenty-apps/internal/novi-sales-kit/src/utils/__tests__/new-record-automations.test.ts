import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  runNewDealAutomations,
  runNewLeadAutomations,
} from '../sales-automations';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('../record-client', () => ({
  createRecordClient: () => mocks.client,
  createApplicationRecordClient: () => mocks.client,
}));

const setUp = (kind: 'leads' | 'opportunities', hasRotation: boolean) => {
  const memory = createInMemoryRecordClient({
    [kind]: Array.from({ length: 50 }, (_, index) => ({
      id: `record-${index}`,
      name: `Record ${index}`,
      ownerId: null,
    })),
    rotationMembers: hasRotation
      ? [
          {
            id: 'member',
            isActive: true,
            forLeads: true,
            forDeals: true,
            memberId: 'anna',
          },
        ]
      : [],
    salesAutomations: [
      {
        id: 'automation',
        isActive: true,
        trigger: kind === 'leads' ? 'NEW_LEAD' : 'NEW_DEAL',
      },
    ],
    tasks: [],
    taskTargets: [],
  });

  mocks.client = memory.client;

  return memory;
};

const createdBatch = (records: object[]) =>
  ({
    events: records.map((after) => ({ properties: { after: { ...after } } })),
  }) as never;

describe('automations for a batch of new records', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: 0 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not wait when nobody is in the rotation', async () => {
    const { store } = setUp('leads', false);

    await runNewLeadAutomations(createdBatch(store.leads));

    expect(store.tasks).toHaveLength(50);
    expect(Date.now()).toBe(0);
  });

  it('waits once for the owners of the whole batch', async () => {
    const { store } = setUp('opportunities', true);

    setTimeout(() => {
      store.opportunities.forEach((record) => {
        record.ownerId = 'anna';
      });
    }, 1500);

    const run = runNewDealAutomations(createdBatch(store.opportunities));

    await vi.runAllTimersAsync();
    await run;

    expect(store.tasks.map(({ assigneeId }) => assigneeId)).toEqual(
      Array(50).fill('anna'),
    );
    expect(Date.now()).toBe(2000);
  });

  it('gives up after a few seconds when no owner arrives', async () => {
    const { store } = setUp('leads', true);
    const run = runNewLeadAutomations(createdBatch(store.leads));

    await vi.runAllTimersAsync();
    await run;

    expect(store.tasks).toHaveLength(50);
    expect(Date.now()).toBe(5000);
  });

  it('does not wait for records somebody created by hand', async () => {
    const { store } = setUp('leads', true);

    await runNewLeadAutomations(
      createdBatch(
        store.leads.map((lead) => ({
          ...lead,
          createdBy: { workspaceMemberId: 'ben' },
        })),
      ),
    );

    expect(store.tasks[0].assigneeId).toBe('ben');
    expect(Date.now()).toBe(0);
  });
});
