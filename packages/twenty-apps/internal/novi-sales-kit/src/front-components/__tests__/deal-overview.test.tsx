// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createInMemoryRecordClient } from '../../utils/__tests__/create-in-memory-record-client';
import dealOverview from '../deal-overview.front-component';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  AppPath: {},
  navigate: vi.fn(),
  useColorScheme: () => 'light',
  useRecordId: () => 'deal',
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => mocks.client,
}));

vi.mock('../../utils/metadata-client', () => ({
  createMetadataClient: () => ({
    query: () =>
      Promise.resolve({
        objects: {
          edges: [
            {
              node: {
                nameSingular: 'opportunity',
                fieldsList: [
                  { name: 'amount', label: 'Amount', type: 'CURRENCY' },
                ],
              },
            },
          ],
        },
      }),
  }),
}));

const AFTER_SALE = 'After-sale tasks';
const AMOUNT_WARNING = 'Deal amount differs from line items total';

const euro = (amount: number) => ({
  amountMicros: amount * 1_000_000,
  currencyCode: 'EUR',
});

const task = (id: string, status: string, dueAt: string | null) => ({
  id: `target-${id}`,
  targetOpportunityId: 'deal',
  task: { id, title: id, status, dueAt, activityType: null },
});

describe('deal overview', () => {
  let container: HTMLDivElement;
  let root: Root;

  const text = () => container.textContent ?? '';
  const clickButton = (label: string) =>
    act(async () =>
      [...container.querySelectorAll('button')]
        .find((button) => button.textContent === label)
        ?.click(),
    );
  const render = async (deal: object, stageRequirements: object[] = []) => {
    const memory = createInMemoryRecordClient({
      opportunities: [{ id: 'deal', stage: 'CUSTOMER', ...deal }],
      tasks: [{ id: 'Lieferung' }],
      stageRequirements: stageRequirements.map((rule, index) => ({
        id: `rule-${index}`,
        isActive: true,
        ...rule,
      })),
      taskTargets: [
        task('Ohne Termin', 'TODO', null),
        task('Schulung', 'TODO', '2099-02-01T09:00:00.000Z'),
        task('Lieferung', 'IN_PROGRESS', '2099-01-01T09:00:00.000Z'),
        task('Montage', 'DONE', '2099-01-01T09:00:00.000Z'),
      ],
    });
    const { component: DealOverview } = dealOverview as unknown as {
      component: ComponentType;
    };

    mocks.client = memory.client;
    await act(async () => root.render(<DealOverview />));
    await vi.waitFor(() => expect(text()).not.toBe('Loading'));

    return memory;
  };

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('should list all open tasks of a won deal by due date', async () => {
    await render({ dealStatus: 'WON' });

    expect(text()).toContain(AFTER_SALE);
    expect(text()).not.toContain('Montage');

    const positions = ['Lieferung', 'Schulung', 'Ohne Termin'].map((title) =>
      text().indexOf(title),
    );

    expect(positions[0]).toBeGreaterThan(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('should complete the chosen task of a won deal', async () => {
    const { mutations } = await render({ dealStatus: 'WON' });

    await clickButton('Done');
    await clickButton('Without outcome');

    expect(mutations).toEqual([
      {
        name: 'updateTask',
        args: { id: 'Lieferung', data: { status: 'DONE', outcome: null } },
      },
    ]);
  });

  it('should show only the next activity of an open deal', async () => {
    await render({ dealStatus: 'OPEN', stage: 'MEETING' });

    expect(text()).toContain('Next activity');
    expect(text()).toContain('Lieferung');
    expect(text()).not.toContain('Schulung');
    expect(text()).not.toContain(AFTER_SALE);
  });

  it('should name a typo in the stage rules apart from empty fields', async () => {
    const rules = [{ stage: 'MEETING', requiredFields: 'Betrga' }];

    await render({ dealStatus: 'OPEN', stage: 'MEETING' }, rules);

    expect(text()).toContain('Unknown fields in the stage rules: Betrga');
    expect(text()).not.toContain('Important fields still empty');
  });

  it('should show no tasks for a lost deal', async () => {
    await render({ dealStatus: 'LOST' });

    expect(text()).not.toContain('Lieferung');
    expect(text()).not.toContain('Add activity');
  });

  it.each([
    ['a different amount', euro(5), euro(6), true],
    ['the same amount', euro(5), euro(5), false],
    ['no amount', null, euro(6), false],
    ['no line items', euro(5), null, false],
  ])(
    'should handle %s next to the line items total',
    async (_label, amount, lineItemsTotal, isWarned) => {
      await render({ dealStatus: 'WON', amount, lineItemsTotal });

      expect(text().includes(AMOUNT_WARNING)).toBe(isWarned);
    },
  );
});
