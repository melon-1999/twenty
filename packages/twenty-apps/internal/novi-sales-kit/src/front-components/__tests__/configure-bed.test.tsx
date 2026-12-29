// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import configureBedComponent from '../configure-bed.front-component';

const { queryMock, mutationMock, closeSidePanelMock, translateMock } =
  vi.hoisted(() => ({
    translateMock: (message: string, values: Record<string, unknown> = {}) =>
      message.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key])),
    queryMock: vi.fn(),
    mutationMock: vi.fn(),
    closeSidePanelMock: vi.fn(),
  }));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  closeSidePanel: closeSidePanelMock,
  enqueueSnackbar: vi.fn(),
  useColorScheme: () => 'light',
  useRecordId: () => null,
  useSelectedRecordIds: () => ['deal'],
  useTranslate: () => ({ locale: 'de-DE', t: translateMock }),
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ query: queryMock, mutation: mutationMock }),
}));

const euros = (amount: number) => ({
  amountMicros: amount * 1_000_000,
  currencyCode: 'EUR',
});
const PEDAL = { id: 'pedal', name: 'Fußpedal', price: euros(999) };
const ROLL = { id: 'roll', name: 'Rolle', price: euros(999) };
const FACE = { id: 'face', name: 'Gesichtsausschnitt', price: euros(999) };

const RECORDS: Record<string, Record<string, unknown>[]> = {
  products: [
    { id: 'bed', name: 'Bobath', code: '1005.013', price: euros(1000) },
    { id: 'other', name: 'Liege ohne Preise', price: euros(500) },
    PEDAL,
    FACE,
    { id: 'delivery', name: 'Lieferung pauschal', price: euros(200) },
  ],
  equipmentPrices: [
    {
      id: '1',
      baseProductId: 'bed',
      optionProductId: 'pedal',
      optionProduct: PEDAL,
      surcharge: euros(90),
      category: 'Elektrik',
    },
    {
      id: '2',
      baseProductId: 'bed',
      optionProductId: 'face',
      optionProduct: FACE,
      isIncluded: true,
      category: 'Polster',
    },
    {
      id: '3',
      baseProductId: 'bed',
      optionProductId: 'roll',
      optionProduct: ROLL,
      surcharge: euros(20),
      allowedFrameColors: 'Weiß, Grau',
    },
  ],
  quoteTemplates: [{ taxPercent: 19 }],
  lineItems: [{ id: 'line', groupLabel: null, sortOrder: 4 }],
};

describe('configure bed', () => {
  let container: HTMLDivElement;
  let root: Root;

  const text = () => container.textContent?.replace(/\u00a0/g, ' ');
  const optionBox = (name: string) =>
    [...container.querySelectorAll('label')]
      .find((label) => label.textContent?.includes(name))
      ?.querySelector('input');
  const addButton = () => container.querySelector('button');
  const chooseBed = (id: string) =>
    act(async () => {
      const select = container.querySelector<HTMLSelectElement>('#bed-model');

      if (select) {
        select.value = id;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

  beforeEach(async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    closeSidePanelMock.mockReset();
    mutationMock.mockReset().mockResolvedValue({});
    queryMock
      .mockReset()
      .mockImplementation(async (selection: Record<string, unknown>) => {
        const [name] = Object.keys(selection);

        return {
          [name]: {
            edges: RECORDS[name].map((node) => ({ node })),
            pageInfo: { hasNextPage: false },
          },
        };
      });
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);

    const { component: ConfigureBed } = configureBedComponent as unknown as {
      component: ComponentType;
    };

    await act(async () => root.render(<ConfigureBed />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('should show the prices of the chosen bed and update the total', async () => {
    await chooseBed('bed');

    expect(text()).toContain('1005.013');
    expect(text()).toContain('+90,00 €');
    expect(text()).toContain('Included');
    expect(text()).not.toContain('999,00');
    expect(optionBox('Gesichtsausschnitt')?.checked).toBe(true);
    expect(text()).toContain('1.428,00 €');

    await act(async () => optionBox('Fußpedal')?.click());

    expect(text()).toContain('1.535,10 €');
  });

  it('should add the line items after the existing ones', async () => {
    await chooseBed('bed');
    await act(async () => optionBox('Fußpedal')?.click());
    await act(async () => addButton()?.click());

    expect(mutationMock).toHaveBeenCalledTimes(1);
    expect(mutationMock.mock.calls[0][0].createLineItems.__args.data).toEqual([
      expect.objectContaining({
        opportunityId: 'deal',
        productId: 'bed',
        quoteText: 'Inklusive: Gesichtsausschnitt',
        groupLabel: 'Bobath',
        sortOrder: 5,
      }),
      expect.objectContaining({ productId: 'pedal', sortOrder: 6 }),
      expect.objectContaining({ productId: 'delivery', sortOrder: 7 }),
    ]);
    expect(closeSidePanelMock).toHaveBeenCalledTimes(1);
  });

  it('should block saving until the value an option depends on is chosen', async () => {
    const message =
      'The selected equipment still needs a choice for: Frame color';

    await chooseBed('bed');
    expect(text()).not.toContain(message);

    await act(async () => optionBox('Rolle')?.click());
    expect(text()).toContain(message);
    expect(addButton()?.disabled).toBe(true);

    await act(async () => {
      const select =
        container.querySelector<HTMLSelectElement>('#bed-frame-color');

      if (select) {
        select.value = 'Weiß';
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    expect(text()).not.toContain(message);
    expect(addButton()?.disabled).toBe(false);
  });

  it('should keep the form open when saving fails', async () => {
    mutationMock.mockRejectedValue(new Error('offline'));
    await chooseBed('bed');
    await act(async () => addButton()?.click());

    expect(closeSidePanelMock).not.toHaveBeenCalled();
    expect(addButton()?.disabled).toBe(false);
  });

  it('should say when a bed falls back to list prices', async () => {
    await chooseBed('other');

    expect(text()).toContain(
      'This bed has no equipment prices, so list prices apply',
    );
    expect(text()).toContain('+999,00 €');
  });
});
