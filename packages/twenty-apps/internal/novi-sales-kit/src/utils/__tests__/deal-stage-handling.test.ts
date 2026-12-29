import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../../logic-functions/on-opportunity-deal-status-changed';
import {
  runDealWonAutomations,
  runStageChangeAutomations,
} from '../sales-automations';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({
  client: undefined as unknown,
  missingFields: [] as string[],
  failingDealIds: [] as string[],
}));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineLogicFunction: ({ handler }: { handler: unknown }) => handler,
}));
vi.mock('../metadata-client', () => ({ createMetadataClient: vi.fn() }));
vi.mock('../record-client', () => ({
  createRecordClient: () => mocks.client,
  createApplicationRecordClient: () => mocks.client,
}));
vi.mock('../stage-requirements', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  loadStageRequirementContext: async () => ({
    rules: [{ stage: 'CUSTOMER', requiredFields: 'Betrag', isHintOnly: false }],
    fields: [],
    stageOptions: STAGE_OPTIONS,
  }),
  loadOpportunityFields: async () => ({
    fields: [],
    stageOptions: STAGE_OPTIONS,
  }),
  checkStageRequirements: async (
    _client: unknown,
    _context: unknown,
    id: string,
    stage: string,
  ) => {
    if (mocks.failingDealIds.includes(id)) {
      throw new Error(`Check of ${id} failed`);
    }

    return stage === 'CUSTOMER' ? mocks.missingFields : [];
  },
}));

const STAGE_OPTIONS = [
  { value: 'NEW', label: 'Neu', position: 0 },
  { value: 'PROPOSAL', label: 'Angebot', position: 1 },
  { value: 'CUSTOMER', label: 'Gewonnen', position: 2 },
];

const deal = (stage: string, dealStatus: string) => ({
  id: 'deal',
  name: 'Praxis',
  stage,
  dealStatus,
  pipelineId: null,
  ownerId: 'owner',
  nextActivityAt: null,
  activityStatus: dealStatus === 'OPEN' ? 'NONE' : null,
});

const setUp = (current: ReturnType<typeof deal>, trigger = 'DEAL_WON') => {
  const memory = createInMemoryRecordClient({
    opportunities: [{ ...current }],
    pipelines: [],
    tasks: [],
    taskTargets: [],
    salesAutomations: [
      { id: 'automation', isActive: true, trigger, taskTitle: 'Einführung' },
    ],
  });

  mocks.client = memory.client;

  return memory;
};

const changed = (
  before: ReturnType<typeof deal>,
  after: ReturnType<typeof deal>,
) =>
  ({
    events: [{ recordId: 'deal', properties: { before, after } }],
  }) as never;

const runHandler = handler as unknown as (batch: never) => Promise<void>;

describe('stage requirements and deal status', () => {
  beforeEach(() => {
    mocks.missingFields = ['Betrag'];
  });

  it('moves a deal back once and never marks it as won', async () => {
    const { store, mutations } = setUp(deal('CUSTOMER', 'OPEN'));

    await runHandler(
      changed(deal('PROPOSAL', 'OPEN'), deal('CUSTOMER', 'OPEN')),
    );

    expect(store.opportunities[0]).toMatchObject({
      stage: 'PROPOSAL',
      dealStatus: 'OPEN',
    });
    expect(store.tasks.map(({ title }) => title)).toEqual([
      'Pflichtfelder fehlen für Gewonnen: Betrag',
    ]);
    expect(mutations.some(({ args }) => args.data?.dealStatus === 'WON')).toBe(
      false,
    );
  });

  it('undoes the won status together with the stage', async () => {
    const { store } = setUp(deal('CUSTOMER', 'WON'));

    await runHandler(
      changed(deal('PROPOSAL', 'OPEN'), deal('CUSTOMER', 'WON')),
    );

    expect(store.opportunities[0]).toMatchObject({
      stage: 'PROPOSAL',
      dealStatus: 'OPEN',
    });
  });

  it('takes back a won status when the won stage has missing fields', async () => {
    const { store } = setUp(deal('PROPOSAL', 'WON'));

    await runHandler(
      changed(deal('PROPOSAL', 'OPEN'), deal('PROPOSAL', 'WON')),
    );

    expect(store.opportunities[0]).toMatchObject({
      stage: 'PROPOSAL',
      dealStatus: 'OPEN',
    });
    expect(store.tasks).toHaveLength(1);
  });

  it('leaves a deal alone that has moved on since the event', async () => {
    const { store, mutations } = setUp(deal('NEW', 'OPEN'));

    await runHandler(
      changed(deal('PROPOSAL', 'OPEN'), deal('CUSTOMER', 'OPEN')),
    );

    expect(store.opportunities[0].stage).toBe('NEW');
    expect(mutations).toEqual([]);
  });

  it('does not overwrite a stage changed right before the write', async () => {
    const { store, hooks } = setUp(deal('CUSTOMER', 'OPEN'));

    hooks.beforeMutation = (name) => {
      if (name === 'updateOpportunities') {
        store.opportunities[0].stage = 'NEW';
      }
    };

    await runHandler(
      changed(deal('PROPOSAL', 'OPEN'), deal('CUSTOMER', 'OPEN')),
    );

    expect(store.opportunities[0].stage).toBe('NEW');
    expect(store.tasks).toEqual([]);
  });

  it('marks a deal as won when nothing is missing', async () => {
    mocks.missingFields = [];
    const { store } = setUp(deal('CUSTOMER', 'OPEN'));

    await runHandler(
      changed(deal('PROPOSAL', 'OPEN'), deal('CUSTOMER', 'OPEN')),
    );

    expect(store.opportunities[0]).toMatchObject({
      stage: 'CUSTOMER',
      dealStatus: 'WON',
      activityStatus: null,
    });
  });
});

describe('date of the last stage change', () => {
  const NOW = '2026-02-01T00:00:00.000Z';
  const ENTERED_AT = '2026-01-01T00:00:00.000Z';
  const ENTERED_AT_RESTORED = '2026-01-01T00:00:00.001Z';

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(NOW) });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    { stageChangedAt: ENTERED_AT, createdAt: '2025-12-01T00:00:00.000Z' },
    { stageChangedAt: null, createdAt: ENTERED_AT },
  ])('survives a move back ($stageChangedAt)', async (dates) => {
    mocks.missingFields = ['Betrag'];
    const before = { ...deal('PROPOSAL', 'OPEN'), ...dates };
    const moved = { ...deal('CUSTOMER', 'OPEN'), ...dates };
    const { store } = setUp(moved);

    await runHandler(changed(before, moved));

    const movedBack = { ...store.opportunities[0] } as unknown as typeof moved;

    expect(movedBack).toMatchObject({
      stage: 'PROPOSAL',
      stageChangedAt: ENTERED_AT_RESTORED,
    });

    await runHandler(changed(moved, movedBack));

    expect(store.opportunities[0]).toMatchObject({
      stage: 'PROPOSAL',
      stageChangedAt: ENTERED_AT_RESTORED,
    });
  });

  it('is set when a deal moves on', async () => {
    mocks.missingFields = [];
    const dates = { stageChangedAt: ENTERED_AT, createdAt: ENTERED_AT };
    const moved = { ...deal('CUSTOMER', 'WON'), ...dates };
    const { store } = setUp(moved);

    await runHandler(changed({ ...deal('PROPOSAL', 'OPEN'), ...dates }, moved));

    expect(store.opportunities[0].stageChangedAt).toBe(NOW);
  });
});

describe('a check that fails', () => {
  beforeEach(() => {
    mocks.missingFields = ['Betrag'];
    mocks.failingDealIds = ['failing'];
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    mocks.failingDealIds = [];
    vi.restoreAllMocks();
  });

  it('neither stops the batch nor the sync, and still fails the run', async () => {
    const ids = ['failing', 'deal'];
    const memory = createInMemoryRecordClient({
      opportunities: ids.map((id) => ({ ...deal('CUSTOMER', 'OPEN'), id })),
      pipelines: [],
      tasks: [],
      taskTargets: [],
    });

    mocks.client = memory.client;

    await expect(
      runHandler({
        events: ids.map((recordId) => ({
          recordId,
          properties: {
            before: { ...deal('PROPOSAL', 'OPEN'), id: recordId },
            after: { ...deal('CUSTOMER', 'OPEN'), id: recordId },
          },
        })),
      } as never),
    ).rejects.toThrow('Check of failing failed');

    expect(memory.store.opportunities).toMatchObject([
      { id: 'failing', stage: 'CUSTOMER', dealStatus: 'WON' },
      { id: 'deal', stage: 'PROPOSAL', dealStatus: 'OPEN' },
    ]);
  });
});

describe('stage automation with a task of the same title', () => {
  it.each([
    ['Einführung: Praxis', 'TODO', 0],
    ['Einführung', 'TODO', 0],
    ['Einführung: Praxis', 'DONE', 1],
    ['Einführungstermin', 'TODO', 1],
  ])('"%s" in %s leads to %i new tasks', async (title, status, count) => {
    mocks.missingFields = [];
    const { store } = setUp(deal('PROPOSAL', 'OPEN'), 'STAGE_CHANGED');

    store.taskTargets.push({
      id: 'target',
      targetOpportunityId: 'deal',
      task: { title, status },
    });

    await runStageChangeAutomations(
      changed(deal('NEW', 'OPEN'), deal('PROPOSAL', 'OPEN')),
    );

    expect(store.tasks).toHaveLength(count);
  });
});

describe('automations of a move that will be undone', () => {
  const won = changed(deal('PROPOSAL', 'OPEN'), deal('PROPOSAL', 'WON'));
  const moved = changed(deal('PROPOSAL', 'OPEN'), deal('CUSTOMER', 'OPEN'));

  it.each([
    { missingFields: ['Betrag'], taskCount: 0 },
    { missingFields: [], taskCount: 1 },
  ])(
    'creates $taskCount tasks with $missingFields missing',
    async ({ missingFields, taskCount }) => {
      mocks.missingFields = missingFields;

      const wonMemory = setUp(deal('PROPOSAL', 'WON'));
      await runDealWonAutomations(won);
      expect(wonMemory.store.tasks).toHaveLength(taskCount);

      const movedMemory = setUp(deal('CUSTOMER', 'OPEN'), 'STAGE_CHANGED');
      await runStageChangeAutomations(moved);
      expect(movedMemory.store.tasks).toHaveLength(taskCount);
    },
  );
});
