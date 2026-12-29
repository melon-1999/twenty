import { describe, expect, it, vi } from 'vitest';
import { computeFollowUpDueAt, syncQuoteStatus } from '../quote-status-sync';
import { buildStableUuid } from '../stable-uuid';
import {
  createInMemoryRecordClient,
  matchesFilter,
  type StoredRecord,
} from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('../record-client', () => ({
  createApplicationRecordClient: () => mocks.client,
  createRecordClient: () => {
    throw new Error('The status must be synced with the rights of the app');
  },
}));

const PREVIOUS_ID = '11111111-1111-4111-8111-111111111111';
const followUpOf = (quoteId: string) =>
  buildStableUuid('quote-follow-up', quoteId);

const NOW = new Date('2026-01-01T10:00:00Z');

const setUp = (
  status: string,
  deal: Record<string, unknown> = {},
  quote: Record<string, unknown> = {},
  others: Record<string, StoredRecord[]> = {},
) => {
  const memory = createInMemoryRecordClient({
    quotes: [
      {
        id: 'quote',
        name: 'Angebot A-7',
        status,
        validUntil: '2026-01-31',
        opportunity: { id: 'deal', name: 'Liege' },
        ...quote,
      },
      ...(others.quotes ?? []),
    ],
    opportunities: [
      {
        id: 'deal',
        stage: 'MEETING',
        dealStatus: 'OPEN',
        ownerId: 'owner',
        ...deal,
      },
    ],
    tasks: others.tasks ?? [],
    taskTargets: others.taskTargets ?? [],
  });
  const { mutation } = memory.client;

  memory.client.mutation = async (selection) => {
    const deletion = selection.deleteTasks as
      { __args: { filter: Record<string, unknown> } } | undefined;

    if (!deletion) {
      return mutation(selection);
    }

    const { store } = memory;

    store.tasks = store.tasks.filter(
      (task) => !matchesFilter(task, deletion.__args.filter),
    );

    return { deleteTasks: [] };
  };

  mocks.client = memory.client;

  return memory;
};

const sync = (status: string) =>
  syncQuoteStatus(
    { recordId: 'quote', workspaceMemberId: 'actor', after: { status } },
    NOW,
  );

describe('sent quote', () => {
  it('moves the deal to proposal and plans one follow-up', async () => {
    const { store } = setUp('SENT');

    await sync('SENT');
    await sync('SENT');

    expect(store.opportunities[0]).toMatchObject({
      stage: 'PROPOSAL',
      dealStatus: 'OPEN',
    });
    expect(store.tasks).toEqual([
      expect.objectContaining({
        title: 'Angebot nachfassen: A-7, Liege',
        status: 'TODO',
        dueAt: '2026-01-06T10:00:00.000Z',
        assigneeId: 'owner',
      }),
    ]);
    expect(store.taskTargets).toEqual([
      expect.objectContaining({
        taskId: store.tasks[0].id,
        targetOpportunityId: 'deal',
      }),
    ]);
  });

  it('links a task that an interrupted run left without its deal', async () => {
    const { store } = setUp('SENT');

    await sync('SENT');
    store.taskTargets.length = 0;
    await sync('SENT');

    expect(store.tasks).toHaveLength(1);
    expect(store.taskTargets).toHaveLength(1);
  });

  it.each(['PROPOSAL', 'CUSTOMER', 'PL_ABCDEF12_NEU'])(
    'leaves a deal in %s where it is',
    async (stage) => {
      const { store } = setUp('SENT', { stage });

      await sync('SENT');

      expect(store.opportunities[0].stage).toBe(stage);
      expect(store.tasks).toHaveLength(1);
    },
  );

  it('gives the task to whoever sent the quote when the deal has no owner', async () => {
    const { store } = setUp('SENT', { ownerId: null });

    await sync('SENT');

    expect(store.tasks[0].assigneeId).toBe('actor');
  });

  it('does nothing for a closed deal', async () => {
    const { mutations } = setUp('SENT', { dealStatus: 'LOST' });

    await sync('SENT');

    expect(mutations).toEqual([]);
  });
});

describe('follow-up that exists already', () => {
  const linkedTask = (title: string, status: string) => ({
    taskTargets: [
      { id: 'target', targetOpportunityId: 'deal', task: { title, status } },
    ],
  });

  it.each([
    ['Angebot nachfassen: Praxis', 'TODO', 0],
    ['Angebot nachfassen', 'TODO', 0],
    ['Angebot nachfassen: Praxis', 'DONE', 1],
    ['Angebot schreiben', 'TODO', 1],
  ])('"%s" in %s leads to %i new tasks', async (title, status, count) => {
    const { store } = setUp('SENT', {}, {}, linkedTask(title, status));

    await sync('SENT');

    expect(store.tasks).toHaveLength(count);
    expect(store.opportunities[0].stage).toBe('PROPOSAL');
  });

  it('is there before the deal changes its stage', async () => {
    const { mutations } = setUp('SENT');

    await sync('SENT');

    expect(mutations.map(({ name }) => name)).toEqual([
      'createTask',
      'createTaskTarget',
      'updateOpportunities',
    ]);
  });
});

describe('new version that is sent', () => {
  it.each([
    ['SENT', 'REPLACED'],
    ['ACCEPTED', 'ACCEPTED'],
  ])('turns a previous quote in %s into %s', async (from, to) => {
    const { store } = setUp(
      'SENT',
      {},
      { previousQuoteId: PREVIOUS_ID },
      {
        quotes: [{ id: PREVIOUS_ID, status: from }],
        tasks: [{ id: followUpOf(PREVIOUS_ID), status: 'TODO' }],
      },
    );

    await sync('SENT');

    expect(store.quotes[1].status).toBe(to);
    expect(store.tasks.map(({ id }) => id)).toEqual([followUpOf('quote')]);
  });
});

describe('closed quote', () => {
  it.each(['ACCEPTED', 'DECLINED', 'REPLACED'])(
    'needs no follow-up when it is %s',
    async (status) => {
      const { store } = setUp(
        status,
        {},
        {},
        {
          tasks: [
            { id: followUpOf('quote'), status: 'TODO' },
            { id: 'other', status: 'TODO' },
          ],
        },
      );

      await sync(status);

      expect(store.tasks.map(({ id }) => id)).toEqual(['other']);
    },
  );

  it('keeps a follow-up that is done', async () => {
    const { store } = setUp(
      'DECLINED',
      {},
      {},
      { tasks: [{ id: followUpOf('quote'), status: 'DONE' }] },
    );

    await sync('DECLINED');

    expect(store.tasks).toHaveLength(1);
    expect(store.opportunities[0].dealStatus).toBe('OPEN');
  });
});

describe('accepted quote', () => {
  it('wins the deal', async () => {
    const { store } = setUp('ACCEPTED', { stage: 'PROPOSAL' });

    await sync('ACCEPTED');

    expect(store.opportunities[0]).toMatchObject({
      stage: 'CUSTOMER',
      dealStatus: 'WON',
    });
    expect(store.tasks).toEqual([]);
  });

  it('keeps the stage in a pipeline of its own', async () => {
    const { store } = setUp('ACCEPTED', { stage: 'PL_ABCDEF12_NEU' });

    await sync('ACCEPTED');

    expect(store.opportunities[0]).toMatchObject({
      stage: 'PL_ABCDEF12_NEU',
      dealStatus: 'WON',
    });
  });

  it('writes nothing to a deal that is won already', async () => {
    const { mutations } = setUp('ACCEPTED', {
      stage: 'CUSTOMER',
      dealStatus: 'WON',
    });

    await sync('ACCEPTED');

    expect(mutations).toEqual([]);
  });

  it('tries again when the deal changes in between', async () => {
    const { store, hooks } = setUp('ACCEPTED');
    let hasChanged = false;

    hooks.beforeMutation = () => {
      if (!hasChanged) {
        hasChanged = true;
        store.opportunities[0].stage = 'PROPOSAL';
      }
    };

    await sync('ACCEPTED');

    expect(store.opportunities[0]).toMatchObject({
      stage: 'CUSTOMER',
      dealStatus: 'WON',
    });
  });
});

describe('other quotes', () => {
  it('ignores a status that was changed again', async () => {
    const { mutations } = setUp('DRAFT');

    await sync('ACCEPTED');

    expect(mutations).toEqual([]);
  });

  it('ignores a quote without a deal', async () => {
    const { mutations } = setUp('SENT', {}, { opportunity: null });

    await sync('SENT');

    expect(mutations).toEqual([]);
  });
});

describe('computeFollowUpDueAt', () => {
  it.each([
    [null, '2026-01-06T10:00:00.000Z'],
    ['2026-01-31', '2026-01-06T10:00:00.000Z'],
    ['2026-01-04', '2026-01-03T08:00:00.000Z'],
    ['2025-12-01', '2026-01-01T10:00:00.000Z'],
  ])('is due before %s', (validUntil, expected) => {
    expect(computeFollowUpDueAt(validUntil, NOW)).toBe(expected);
  });
});
