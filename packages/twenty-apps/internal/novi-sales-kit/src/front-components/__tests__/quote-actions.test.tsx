// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createInMemoryRecordClient,
  type StoredRecord,
} from '../../utils/__tests__/create-in-memory-record-client';
import createQuote from '../create-quote.front-component';
import reprintQuote from '../reprint-quote.front-component';
import reviseQuote from '../revise-quote.front-component';
import sendQuote from '../send-quote.front-component';

const mocks = vi.hoisted(() => ({
  client: undefined as unknown,
  accounts: [] as { id: string }[],
  execute: undefined as (() => Promise<void>) | undefined,
  selectedId: '',
  enqueueSnackbar: vi.fn(),
  navigate: vi.fn(),
  openSidePanelPage: vi.fn(),
}));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));
vi.mock('twenty-sdk/front-component', () => ({
  AppPath: { RecordShowPage: 'record' },
  Command: ({ execute }: { execute: () => Promise<void> }) => {
    mocks.execute = execute;

    return null;
  },
  SidePanelPages: { ComposeEmail: 'compose-email' },
  closeSidePanel: vi.fn(),
  enqueueSnackbar: mocks.enqueueSnackbar,
  navigate: mocks.navigate,
  openSidePanelPage: mocks.openSidePanelPage,
  useColorScheme: () => 'light',
  useRecordId: () => null,
  useSelectedRecordIds: () => [mocks.selectedId],
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
}));
vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => mocks.client,
}));
vi.mock('../../utils/metadata-client', () => ({
  createMetadataClient: () => ({
    query: async () => ({ myConnectedAccounts: mocks.accounts }),
  }),
}));

const DEAL = {
  id: 'deal',
  name: 'Liege',
  company: { name: 'Praxis' },
  pointOfContact: {
    name: { firstName: 'Anna', lastName: 'Müller' },
    salutation: 'MRS',
    title: 'Dr.',
    emails: { primaryEmail: 'anna@example.com' },
  },
};
const QUOTE_ID = '22222222-2222-4222-8222-222222222222';
const QUOTE = {
  id: QUOTE_ID,
  name: 'Angebot A-7',
  status: 'DRAFT',
  salutation: 'Sehr geehrte Frau Dr. Müller,',
  validUntil: '2026-01-31',
  file: [{ fileId: 'file', label: 'Angebot-A-7.pdf', url: 'https://pdf.test' }],
  opportunity: DEAL,
};

describe('quote actions', () => {
  let container: HTMLDivElement;
  let root: Root;

  const setUp = ({
    quotes = [QUOTE],
    emailTemplates = [],
    quoteTemplates = [],
  }: Record<string, StoredRecord[]> = {}) => {
    const memory = createInMemoryRecordClient({
      quotes,
      emailTemplates,
      quoteTemplates,
      opportunities: [DEAL],
      lineItems: [{ id: 'item', opportunityId: 'deal' }],
    });

    mocks.client = memory.client;

    return memory;
  };
  const render = async (widget: unknown, selectedId: string) => {
    const { component: Widget } = widget as { component: ComponentType };

    mocks.selectedId = selectedId;
    await act(async () => root.render(<Widget />));
  };
  // Opening a draft asks for a new print, which the server ends here at once.
  const openSendPanel = async (
    { store, client }: ReturnType<typeof setUp>,
    printed: Record<string, unknown> = {},
  ) => {
    const { mutation } = client;

    vi.useFakeTimers();
    client.mutation = async (selection) => {
      const result = await mutation(selection);

      if ('updateQuote' in selection) {
        Object.assign(store.quotes[0], { printRequestedAt: null, ...printed });
      }

      return result;
    };
    await render(sendQuote, QUOTE_ID);
    await act(() => vi.advanceTimersByTimeAsync(1000));
  };
  const field = (id: string) =>
    container.querySelector<HTMLInputElement>(`#${id}`);
  const change = async (id: string, value: string) => {
    const element = field(id);

    if (!element) {
      throw new Error(`${id} is missing`);
    }

    await act(async () => {
      Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(element),
        'value',
      )?.set?.call(element, value);
      element.dispatchEvent(
        new Event(element.tagName === 'SELECT' ? 'change' : 'input', {
          bubbles: true,
        }),
      );
    });
  };
  const button = (label: string) =>
    [...container.querySelectorAll('button')].find(
      ({ textContent }) => textContent === label,
    );
  const click = (label: string) =>
    act(async () => {
      button(label)?.click();
    });

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.clearAllMocks();
    mocks.accounts = [{ id: 'account' }];
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('send', () => {
    const SEND = 'Open email and mark as sent';

    it('opens the filled template with the PDF and marks the quote', async () => {
      const memory = setUp({
        emailTemplates: [
          { id: 'other', name: 'Danke', subject: 'x', body: 'x' },
          {
            id: 'template',
            name: 'Angebot senden',
            subject: 'Angebot {{quoteNumber}} für {{companyName}}',
            body: 'Gültig bis {{validUntil}}',
          },
        ],
      });

      mocks.openSidePanelPage.mockImplementationOnce(async () => {
        expect(memory.store.quotes[0].status).toBe('SENT');
      });
      await openSendPanel(memory);

      expect(container.querySelector('a')?.href).toBe('https://pdf.test/');

      await click(SEND);

      expect(mocks.openSidePanelPage).toHaveBeenCalledExactlyOnceWith({
        page: 'compose-email',
        connectedAccountId: 'account',
        defaultTo: 'anna@example.com',
        defaultSubject: 'Angebot A-7 für Praxis',
        defaultBody: 'Gültig bis 31.01.2026',
        defaultAttachments: [{ id: 'file', name: 'Angebot-A-7.pdf' }],
        contextRecord: { objectNameSingular: 'opportunity', recordId: 'deal' },
      });
      expect(mocks.enqueueSnackbar).not.toHaveBeenCalled();
    });

    it('uses the edited recipient and the standard text', async () => {
      await openSendPanel(setUp());
      await change('send-quote-to', 'praxis@example.com');
      await click(SEND);

      expect(mocks.openSidePanelPage.mock.calls[0][0]).toMatchObject({
        defaultTo: 'praxis@example.com',
        defaultSubject: 'Angebot A-7',
        defaultBody: expect.stringContaining('Sehr geehrte Frau Dr. Müller,'),
      });
    });

    it('marks nothing as sent without a mailbox', async () => {
      const memory = setUp();

      mocks.accounts = [];
      await openSendPanel(memory);
      await click(SEND);

      expect(memory.store.quotes[0].status).toBe('DRAFT');
      expect(mocks.openSidePanelPage).not.toHaveBeenCalled();
      expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({
        message: 'Connect a mailbox first',
        variant: 'error',
      });
    });

    it('keeps the status of an accepted quote', async () => {
      const { store } = setUp({ quotes: [{ ...QUOTE, status: 'ACCEPTED' }] });

      await render(sendQuote, QUOTE_ID);
      await click(SEND);

      expect(store.quotes[0].status).toBe('ACCEPTED');
      expect(mocks.openSidePanelPage).toHaveBeenCalledOnce();
    });

    it('ignores a print request left on a sent quote', async () => {
      const { mutations } = setUp({
        quotes: [
          {
            ...QUOTE,
            status: 'SENT',
            printRequestedAt: '2026-01-01T10:00:00Z',
          },
        ],
      });

      await render(sendQuote, QUOTE_ID);

      expect(button(SEND)?.disabled).toBe(false);
      expect(mutations).toEqual([]);
    });

    it('offers a draft only with a PDF printed after opening it', async () => {
      const memory = setUp();

      await openSendPanel(memory, {
        file: [{ fileId: 'new', label: 'Neu.pdf', url: 'https://new.test' }],
      });

      expect(container.querySelector('a')?.href).toBe('https://new.test/');
      expect(button(SEND)?.disabled).toBe(false);
    });

    it('shows why a draft has no PDF', async () => {
      await openSendPanel(setUp(), { file: [], hint: 'Preis fehlt: Liege' });

      expect(container.textContent).toContain('Preis fehlt: Liege');
      expect(button(SEND)?.disabled).toBe(true);
    });

    it('does not send while the print never ends', async () => {
      await openSendPanel(setUp(), {
        printRequestedAt: '2026-01-01T10:00:00Z',
      });

      expect(button(SEND)).toBeUndefined();

      await act(() => vi.advanceTimersByTimeAsync(45_000));

      expect(button(SEND)?.disabled).toBe(true);
    });

    it('attaches the PDF of the moment it is sent', async () => {
      const memory = setUp();

      await openSendPanel(memory);
      memory.store.quotes[0].file = [{ fileId: 'newer', label: 'Neu.pdf' }];
      await click(SEND);

      expect(mocks.openSidePanelPage.mock.calls[0][0]).toMatchObject({
        defaultAttachments: [{ id: 'newer', name: 'Neu.pdf' }],
      });
    });

    it.each([{ file: [] }, { printRequestedAt: '2026-01-01T10:00:00Z' }])(
      'does not send when the PDF is gone by then: %j',
      async (values) => {
        const memory = setUp();

        await openSendPanel(memory);
        Object.assign(memory.store.quotes[0], values);
        await click(SEND);

        expect(memory.store.quotes[0].status).toBe('DRAFT');
        expect(mocks.openSidePanelPage).not.toHaveBeenCalled();
        expect(button(SEND)?.disabled).toBe(true);
      },
    );
  });

  describe('create', () => {
    it('stores template and delivery address and goes on to sending', async () => {
      vi.useFakeTimers();

      const { store } = setUp({
        quotes: [],
        quoteTemplates: [
          { id: 'one', name: 'Standard', deliveryTime: '2 Wochen' },
          { id: 'two', name: 'Klinik', deliveryTime: '8 Wochen' },
        ],
      });

      await render(createQuote, 'deal');
      await change('quote-template', 'two');
      await change('quote-delivery-address', 'Lager');
      await click('Create quote');

      expect(store.quotes[0]).toMatchObject({
        opportunityId: 'deal',
        recipient: 'Praxis\nDr. Anna Müller',
        salutation: 'Sehr geehrte Frau Dr. Müller,',
        deliveryTime: '8 Wochen',
        deliveryAddress: 'Lager',
        templateId: 'two',
      });

      Object.assign(store.quotes[0], { ...QUOTE, id: store.quotes[0].id });
      await act(() => vi.advanceTimersByTimeAsync(1000));
      await click('Send quote');
      store.quotes[0].printRequestedAt = null;
      await act(() => vi.advanceTimersByTimeAsync(1000));

      expect(field('send-quote-to')?.value).toBe('anna@example.com');
    });

    it('keeps a delivery time typed by hand when the template changes', async () => {
      setUp({
        quoteTemplates: [
          { id: 'one', deliveryTime: '2 Wochen' },
          { id: 'two', deliveryTime: '8 Wochen' },
        ],
      });
      await render(createQuote, 'deal');
      await change('quote-delivery-time', 'morgen');
      await change('quote-template', 'two');

      expect(field('quote-delivery-time')?.value).toBe('morgen');
    });
  });

  describe('reprint', () => {
    it('waits until the request is done', async () => {
      vi.useFakeTimers();

      const { store } = setUp();

      await render(reprintQuote, QUOTE_ID);

      const execution = mocks.execute?.();

      await vi.advanceTimersByTimeAsync(2000);

      expect(store.quotes[0].printRequestedAt).toEqual(expect.any(String));
      expect(mocks.enqueueSnackbar).not.toHaveBeenCalled();

      store.quotes[0].printRequestedAt = null;
      await vi.advanceTimersByTimeAsync(1000);
      await execution;

      expect(mocks.enqueueSnackbar).toHaveBeenCalledExactlyOnceWith({
        message: 'PDF created again',
        variant: 'success',
      });
    });

    it('refuses a sent quote', async () => {
      const { mutations } = setUp({ quotes: [{ ...QUOTE, status: 'SENT' }] });

      await render(reprintQuote, QUOTE_ID);
      await mocks.execute?.();

      expect(mutations).toEqual([]);
      expect(mocks.enqueueSnackbar).toHaveBeenCalledWith(
        expect.objectContaining({ variant: 'warning' }),
      );
    });
  });

  it('opens the new version', async () => {
    const { store } = setUp();

    await render(reviseQuote, QUOTE_ID);
    await mocks.execute?.();

    expect(store.quotes[1].name).toBe('Angebot A-7-v2');
    expect(mocks.navigate).toHaveBeenCalledExactlyOnceWith('record', {
      objectNameSingular: 'quote',
      objectRecordId: store.quotes[1].id,
    });
  });
});
