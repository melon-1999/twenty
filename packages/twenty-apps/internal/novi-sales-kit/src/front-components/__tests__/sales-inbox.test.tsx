// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import salesInbox from '../sales-inbox.front-component';
import { type InboxAttachment, type InboxDeal } from '../sales-inbox-data';

const dataMocks = vi.hoisted(() => ({
  createDealFromThread: vi.fn(),
  createLeadFromContact: vi.fn(),
  fetchCurrentMemberId: vi.fn(),
  fetchDealsByThreadId: vi.fn(),
  fetchInboxMessages: vi.fn(),
  fetchMessageAttachments: vi.fn(),
  fetchMyConnectedAccountId: vi.fn(),
  fetchOpenDealsOfContact: vi.fn(),
  fetchThreadStates: vi.fn(),
  linkThreadToDeal: vi.fn(),
  saveThreadState: vi.fn(),
  unlinkThreadFromDeal: vi.fn(),
}));

vi.mock('../sales-inbox-data', () => dataMocks);

vi.mock('twenty-sdk/define', () => ({
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  AppPath: {},
  SidePanelPages: {},
  enqueueSnackbar: vi.fn(),
  navigate: vi.fn(),
  openSidePanelPage: vi.fn(),
  useColorScheme: () => 'light',
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
  useUserId: () => 'user',
}));

const buildMessage = (name: string) => ({
  id: `message-${name}`,
  subject: `Subject ${name}`,
  text: `Text ${name}`,
  receivedAt: '2026-01-01T00:00:00Z',
  headerMessageId: null,
  messageThreadId: `thread-${name}`,
  direction: 'INCOMING',
  participants: [
    {
      role: 'FROM',
      handle: `${name}@example.com`,
      displayName: name,
      personId: `person-${name}`,
      workspaceMemberId: null,
      companyId: null,
    },
  ],
});

const buildAttachment = (name: string): InboxAttachment => ({
  id: `attachment-${name}`,
  name: `file-${name}`,
  url: `https://example.com/${name}`,
  targetMessageId: `message-${name}`,
});

describe('sales inbox', () => {
  let container: HTMLDivElement;
  let root: Root;
  let resolveDeals: Record<string, (deals: InboxDeal[]) => void>;
  let resolveAttachments: Record<
    string,
    (attachments: InboxAttachment[]) => void
  >;

  const threadRow = (name: string) =>
    [...container.querySelectorAll('button')].find((button) =>
      button.textContent?.includes(`Subject ${name}`),
    );
  const selectThread = (name: string) =>
    act(async () => threadRow(name)?.click());
  const pickDeal = (dealId: string) =>
    act(async () => {
      const select = [...container.querySelectorAll('select')].find(
        (candidate) => candidate.textContent?.includes('Link to deal'),
      );

      if (!select) {
        throw new Error('The deal picker is missing');
      }

      select.value = dealId;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

  beforeEach(async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.resetAllMocks();
    resolveDeals = {};
    resolveAttachments = {};
    dataMocks.fetchInboxMessages.mockResolvedValue({
      messages: [buildMessage('anna'), buildMessage('ben')],
      endCursor: null,
    });
    dataMocks.fetchDealsByThreadId.mockResolvedValue({});
    dataMocks.fetchCurrentMemberId.mockResolvedValue('member');
    dataMocks.fetchThreadStates.mockResolvedValue([]);
    dataMocks.saveThreadState.mockImplementation(
      async ({ thread }: { thread: { id: string } }) => ({
        id: `state-${thread.id}`,
        messageThreadId: thread.id,
        isArchived: false,
        label: `Label of ${thread.id}`,
        readAt: '2026-01-02T00:00:00Z',
      }),
    );
    dataMocks.fetchOpenDealsOfContact.mockImplementation(
      ({ displayName }: { displayName: string }) =>
        new Promise((resolve) => {
          resolveDeals[displayName] = resolve;
        }),
    );
    dataMocks.fetchMessageAttachments.mockImplementation(
      ([messageId]: string[]) =>
        new Promise((resolve) => {
          resolveAttachments[messageId.replace('message-', '')] = resolve;
        }),
    );

    const { component: SalesInbox } = salesInbox as unknown as {
      component: ComponentType;
    };

    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
    await act(async () => root.render(<SalesInbox />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('ignores deals and attachments that arrive after switching threads', async () => {
    await selectThread('anna');
    await selectThread('ben');
    await act(async () => {
      resolveDeals.ben([{ id: 'deal-ben', name: 'Deal of ben' }]);
      resolveAttachments.ben([buildAttachment('ben')]);
    });
    await act(async () => {
      resolveDeals.anna([{ id: 'deal-anna', name: 'Deal of anna' }]);
      resolveAttachments.anna([buildAttachment('anna')]);
    });

    expect(container.textContent).toContain('Deal of ben');
    expect(container.textContent).toContain('file-ben');
    expect(container.textContent).not.toContain('Deal of anna');
  });

  it('keeps changes made on another thread while a deal is being linked', async () => {
    let finishLink = () => {};

    dataMocks.linkThreadToDeal.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishLink = resolve;
        }),
    );
    await selectThread('anna');
    await act(async () =>
      resolveDeals.anna([{ id: 'deal-anna', name: 'Deal of anna' }]),
    );
    await pickDeal('deal-anna');
    await selectThread('ben');
    await act(async () => finishLink());

    expect(threadRow('anna')?.textContent).toContain('Deal of anna');
    expect(threadRow('ben')?.textContent).toContain('Label of thread-ben');
  });

  const findButton = (label: string) =>
    [...container.querySelectorAll('button')].find(
      (button) =>
        button.textContent === label ||
        button.getAttribute('aria-label') === label,
    );
  const clickButton = (label: string) =>
    act(async () => {
      const button = findButton(label);

      if (!button) {
        throw new Error(`The button "${label}" is missing`);
      }

      button.click();
    });
  const mockArchivedAnna = (readAt: string) =>
    dataMocks.fetchThreadStates.mockResolvedValue([
      {
        id: 'state-anna',
        messageThreadId: 'thread-anna',
        isArchived: true,
        label: null,
        readAt,
      },
    ]);

  it('removes only the deal that was unlinked', async () => {
    dataMocks.fetchDealsByThreadId.mockResolvedValue({
      'thread-anna': [
        { id: 'deal-1', name: 'First deal' },
        { id: 'deal-2', name: 'Second deal' },
      ],
    });
    await clickButton('Refresh');
    await selectThread('anna');
    await act(async () =>
      container
        .querySelector<HTMLButtonElement>(
          '[aria-label="Remove link to {name}"]',
        )
        ?.click(),
    );

    expect(dataMocks.unlinkThreadFromDeal).toHaveBeenCalledWith(
      'thread-anna',
      'deal-1',
    );
    expect(container.textContent).not.toContain('First deal');
    expect(threadRow('anna')?.textContent).toContain('Second deal');
  });

  it('keeps the deal when unlinking fails', async () => {
    dataMocks.unlinkThreadFromDeal.mockRejectedValue(new Error('forbidden'));
    dataMocks.fetchDealsByThreadId.mockResolvedValue({
      'thread-anna': [{ id: 'deal-1', name: 'First deal' }],
    });
    await clickButton('Refresh');
    await selectThread('anna');
    await clickButton('Remove link to {name}');

    expect(threadRow('anna')?.textContent).toContain('First deal');
  });

  it('shows new emails after a click on refresh', async () => {
    dataMocks.fetchInboxMessages.mockResolvedValue({
      messages: [buildMessage('carla'), buildMessage('anna')],
      endCursor: null,
    });
    await clickButton('Refresh');

    expect(threadRow('carla')).toBeDefined();
  });

  it('keeps the loaded emails when a refresh fails', async () => {
    dataMocks.fetchInboxMessages.mockRejectedValue(new Error('offline'));
    await clickButton('Refresh');

    expect(threadRow('anna')).toBeDefined();
  });

  it('ignores a refresh that was overtaken by a change', async () => {
    let finishRefresh = (_page: unknown) => {};

    dataMocks.fetchInboxMessages.mockReturnValue(
      new Promise((resolve) => {
        finishRefresh = resolve;
      }),
    );
    await clickButton('Refresh');
    await selectThread('anna');
    await act(async () =>
      resolveDeals.anna([{ id: 'deal-anna', name: 'Deal of anna' }]),
    );
    await pickDeal('deal-anna');
    await act(async () =>
      finishRefresh({ messages: [buildMessage('anna')], endCursor: null }),
    );

    expect(threadRow('anna')?.textContent).toContain('Deal of anna');
  });

  it('returns an archived thread to the inbox for good once it is read', async () => {
    mockArchivedAnna('2025-12-31T00:00:00Z');
    await clickButton('Refresh');

    expect(threadRow('anna')).toBeDefined();

    await selectThread('anna');

    expect(dataMocks.saveThreadState).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { readAt: expect.any(String), isArchived: false },
      }),
    );
  });

  it('leaves an archived thread without a new email in the archive', async () => {
    mockArchivedAnna('2026-01-01T00:00:00Z');
    await clickButton('Refresh');

    expect(threadRow('anna')).toBeUndefined();

    await clickButton('Archive');

    expect(threadRow('anna')).toBeDefined();
  });

  describe('while the page stays open', () => {
    const remount = async () => {
      await act(async () => root.unmount());
      vi.useFakeTimers();
      root = createRoot(container);

      const { component: SalesInbox } = salesInbox as unknown as {
        component: ComponentType;
      };

      await act(async () => root.render(<SalesInbox />));
      dataMocks.fetchInboxMessages.mockClear();
    };

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    it('refreshes on its own while the tab is visible', async () => {
      await remount();
      await act(async () => vi.advanceTimersByTimeAsync(60_000));

      expect(dataMocks.fetchInboxMessages).toHaveBeenCalledTimes(1);
    });

    it('does not refresh while the tab is hidden', async () => {
      await remount();
      vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
      await act(async () => vi.advanceTimersByTimeAsync(180_000));

      expect(dataMocks.fetchInboxMessages).not.toHaveBeenCalled();
    });
  });
});
