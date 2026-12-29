// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDeviceWorkspace } from '../../utils/__tests__/create-device-workspace';
import { buildDerivedUuid } from '../../utils/confirm-delivery';
import confirmDeliveryComponent from '../confirm-delivery.front-component';

const mocks = vi.hoisted(() => ({
  client: undefined as unknown,
  closeSidePanel: vi.fn(),
}));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  closeSidePanel: mocks.closeSidePanel,
  enqueueSnackbar: vi.fn(),
  useColorScheme: () => 'light',
  useRecordId: () => null,
  useSelectedRecordIds: () => ['11111111-1111-4111-8111-111111111111'],
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => mocks.client,
}));

const setUp = (dealStatus: string) => {
  const workspace = createDeviceWorkspace({
    opportunities: [
      {
        id: '11111111-1111-4111-8111-111111111111',
        name: 'Praxis Berg',
        dealStatus,
        actualDeliveryDate: '2027-01-10',
      },
    ],
    lineItems: [
      {
        id: '22222222-2222-4222-8222-222222222222',
        opportunityId: '11111111-1111-4111-8111-111111111111',
        quantity: 2,
        productId: 'bed',
        product: { name: 'Therapieliege' },
      },
    ],
    devices: [],
  });

  mocks.client = workspace.client;

  return workspace;
};

describe('confirm delivery', () => {
  let container: HTMLDivElement;
  let root: Root;

  const render = async () => {
    const { component: ConfirmDelivery } =
      confirmDeliveryComponent as unknown as { component: ComponentType };

    await act(async () => root.render(<ConfirmDelivery />));
  };

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    mocks.closeSidePanel.mockClear();
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('should create the ticked units with their serial numbers', async () => {
    const { store } = setUp('WON');

    await render();

    const [, secondCheckbox] = container.querySelectorAll<HTMLInputElement>(
      'input[type=checkbox]',
    );

    await act(async () => secondCheckbox.click());

    const serialInputs = container.querySelectorAll<HTMLInputElement>(
      'input[aria-label^="Serial number"]',
    );

    expect(serialInputs).toHaveLength(1);
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set?.call(serialInputs[0], 'SN-1');
      serialInputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => container.querySelector('button')?.click());

    expect(store.devices).toEqual([
      expect.objectContaining({
        serialNumber: 'SN-1',
        purchaseDate: new Date().toLocaleDateString('sv-SE'),
      }),
    ]);
    expect(mocks.closeSidePanel).toHaveBeenCalledTimes(1);
  });

  it.each([
    { deliveredUnits: 1, date: new Date().toLocaleDateString('sv-SE') },
    { deliveredUnits: 2, date: '2027-01-10' },
  ])(
    'should suggest $date after $deliveredUnits of 2 units',
    async ({ deliveredUnits, date }) => {
      const { store } = setUp('WON');

      store.lineItems.push({
        id: '33333333-3333-4333-8333-333333333333',
        opportunityId: '11111111-1111-4111-8111-111111111111',
        quantity: 1,
        productId: 'shipping',
        product: { name: 'Lieferung pauschal' },
      });
      store.devices = Array.from({ length: deliveredUnits }, (_, index) => ({
        id: buildDerivedUuid('22222222-2222-4222-8222-222222222222', index + 1),
      }));
      await render();

      expect(
        container.querySelector<HTMLInputElement>('#delivery-date')?.value,
      ).toBe(date);
    },
  );

  it('should not offer the delivery of a deal that is not won', async () => {
    setUp('OPEN');
    await render();

    expect(container.querySelector('button')).toBeNull();
    expect(container.textContent).toContain('Mark the deal as won first');
  });
});
