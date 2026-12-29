// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { navigate } from 'twenty-sdk/front-component';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import myDay from '../my-day.front-component';
import { type MyDay } from '../my-day-data';

const mocks = vi.hoisted(() => ({
  fetchMyDay: vi.fn(),
  markTaskDone: vi.fn(),
  markNotificationsRead: vi.fn(),
  fetchCurrentMemberId: vi.fn(),
}));

vi.mock('../my-day-data', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  fetchMyDay: mocks.fetchMyDay,
  markTaskDone: mocks.markTaskDone,
}));

vi.mock('../notifications-data', () => ({
  fetchNotifications: vi.fn(),
  markNotificationsRead: mocks.markNotificationsRead,
}));

vi.mock('../sales-inbox-data', () => ({
  fetchCurrentMemberId: mocks.fetchCurrentMemberId,
}));

vi.mock('../../utils/record-client', () => ({ createRecordClient: vi.fn() }));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  AppPath: { RecordShowPage: 'record' },
  enqueueSnackbar: vi.fn(),
  navigate: vi.fn(),
  useColorScheme: () => 'light',
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
  useUserId: () => 'user',
}));

const toSection = <TRecord,>(...records: TRecord[]) => ({
  records,
  isTruncated: false,
});

const buildDay = (overrides: Partial<MyDay> = {}): MyDay => ({
  tasks: toSection({
    id: 'task',
    title: 'Call Anna',
    dueAt: '2026-01-01T10:00:00Z',
    missingFields: null,
  }),
  dealsToAnswer: toSection({
    id: 'deal',
    name: 'Deal of Ben',
    company: { name: 'Praxis Ben' },
  }),
  inquiries: toSection({
    id: 'lead',
    name: 'New lead',
    companyName: null,
    createdAt: '2026-01-01T10:00:00Z',
    objectNameSingular: 'lead' as const,
  }),
  quotes: toSection({
    id: 'quote',
    name: 'A26-1',
    validUntil: '2020-01-01',
    opportunity: null,
  }),
  notifications: toSection(
    ...['1', '2'].map((id) => ({
      id,
      name: `Notification ${id}`,
      body: null,
      kind: null,
      recordObject: 'opportunity',
      recordId: 'deal',
      readAt: null,
      createdAt: '2026-01-01T10:00:00Z',
    })),
  ),
  ...overrides,
});

describe('my day', () => {
  let container: HTMLDivElement;
  let root: Root;

  const renderDay = async (day: MyDay) => {
    const { component: MyDayWidget } = myDay as unknown as {
      component: ComponentType;
    };

    mocks.fetchMyDay.mockResolvedValue(day);
    await act(async () => root.render(<MyDayWidget />));
  };
  const card = (title: string) =>
    container.querySelector(`[aria-label="${title}"]`);
  const clickIn = (title: string, label: string) =>
    act(async () => {
      const button = [...(card(title)?.querySelectorAll('button') ?? [])].find(
        (candidate) => candidate.textContent?.includes(label),
      );

      if (!button) {
        throw new Error(`"${label}" is missing in "${title}"`);
      }

      button.click();
    });

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.resetAllMocks();
    mocks.fetchCurrentMemberId.mockResolvedValue('member');
    mocks.markTaskDone.mockResolvedValue(undefined);
    mocks.markNotificationsRead.mockResolvedValue(undefined);
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  });

  it.each([
    ['Overdue and due today', 'Call Anna', 'task', 'task'],
    ['Waiting for a reply', 'Deal of Ben', 'opportunity', 'deal'],
    ['New inquiries', 'New lead', 'lead', 'lead'],
    ['Open quotes', 'A26-1', 'quote', 'quote'],
    ['Unread notifications', 'Notification 1', 'opportunity', 'deal'],
  ])(
    '%s opens its record',
    async (title, label, objectNameSingular, objectRecordId) => {
      await renderDay(buildDay());
      await clickIn(title, label);

      expect(navigate).toHaveBeenCalledWith('record', {
        objectNameSingular,
        objectRecordId,
      });
    },
  );

  it('completes a task and reloads the day', async () => {
    await renderDay(buildDay());
    mocks.fetchMyDay.mockResolvedValue(buildDay({ tasks: toSection() }));
    await clickIn('Overdue and due today', 'Done');

    expect(mocks.markTaskDone).toHaveBeenCalledWith('task');
    expect(card('Overdue and due today')?.textContent).toContain(
      'No tasks due',
    );
  });

  it('marks all listed notifications as read', async () => {
    await renderDay(buildDay());
    await clickIn('Unread notifications', 'Mark all as read');

    expect(mocks.markNotificationsRead).toHaveBeenCalledWith(['1', '2']);
  });

  it('says that a quote has expired', async () => {
    await renderDay(buildDay());

    expect(card('Open quotes')?.textContent).toContain('Expired on');
  });

  it('counts every record and expands long lists', async () => {
    await renderDay(
      buildDay({
        dealsToAnswer: {
          records: Array.from({ length: 8 }, (_, index) => ({
            id: String(index),
            name: `Deal ${index}`,
            company: null,
          })),
          isTruncated: true,
        },
      }),
    );

    expect(card('Waiting for a reply')?.textContent).toContain('8+');
    expect(card('Waiting for a reply')?.textContent).not.toContain('Deal 7');

    await clickIn('Waiting for a reply', 'Show more');

    expect(card('Waiting for a reply')?.textContent).toContain('Deal 7');
  });

  it('marks a section that could not be loaded', async () => {
    await renderDay(buildDay({ quotes: null }));

    expect(card('Open quotes')?.textContent).toContain('Could not be loaded');
    expect(card('Overdue and due today')?.textContent).toContain('Call Anna');
  });
});
