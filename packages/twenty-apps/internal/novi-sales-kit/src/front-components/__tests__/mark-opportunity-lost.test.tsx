// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LOST_REASON_OPTIONS } from '../../fields/opportunity-lost-reason.field';
import markOpportunityLost from '../mark-opportunity-lost.front-component';

const { mutationMock, closeSidePanelMock, selection } = vi.hoisted(() => ({
  mutationMock: vi.fn(),
  closeSidePanelMock: vi.fn(),
  selection: { recordIds: [] as string[], pageRecordId: null as string | null },
}));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  closeSidePanel: closeSidePanelMock,
  enqueueSnackbar: vi.fn(),
  useColorScheme: () => 'light',
  useRecordId: () => selection.pageRecordId,
  useSelectedRecordIds: () => selection.recordIds,
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ mutation: mutationMock }),
}));

describe('mark opportunity lost', () => {
  let container: HTMLDivElement;
  let root: Root;

  const buttons = () => [...container.querySelectorAll('button')];
  const render = async (recordIds: string[], pageRecordId: string | null) => {
    const { component: MarkOpportunityLost } =
      markOpportunityLost as unknown as { component: ComponentType };

    Object.assign(selection, { recordIds, pageRecordId });
    await act(async () => root.render(<MarkOpportunityLost />));
  };
  const clickReason = (label: string) =>
    act(async () =>
      buttons()
        .find((button) => button.textContent === label)
        ?.click(),
    );
  const updates = () =>
    mutationMock.mock.calls.map(
      ([{ updateOpportunity }]) => updateOpportunity.__args,
    );

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    mutationMock.mockReset().mockResolvedValue({});
    closeSidePanelMock.mockReset();
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('should ask for the reason before it changes anything', async () => {
    await render(['deal'], null);

    expect(container.textContent).toContain('Why was the deal lost?');
    expect(buttons().map((button) => button.textContent)).toEqual(
      LOST_REASON_OPTIONS.map(({ label }) => label),
    );
    expect(mutationMock).not.toHaveBeenCalled();
  });

  it('should mark every selected deal as lost with the reason', async () => {
    await render(['first', 'second'], 'page');
    await clickReason('Preis');

    const data = { dealStatus: 'LOST', lostReason: 'PRICE' };

    expect(updates()).toEqual([
      { id: 'first', data },
      { id: 'second', data },
    ]);
    expect(closeSidePanelMock).toHaveBeenCalledTimes(1);
  });

  it('should stay open when a deal could not be updated', async () => {
    mutationMock.mockRejectedValueOnce(new Error('rejected'));
    await render(['first', 'second'], null);
    await clickReason('Preis');

    expect(updates()).toHaveLength(2);
    expect(closeSidePanelMock).not.toHaveBeenCalled();
    expect(buttons().every((button) => !button.disabled)).toBe(true);

    await clickReason('Preis');

    expect(closeSidePanelMock).toHaveBeenCalledTimes(1);
  });

  it('should fall back to the deal of the open page', async () => {
    await render([], 'page');
    await clickReason('Wettbewerber');

    expect(updates()).toEqual([
      { id: 'page', data: { dealStatus: 'LOST', lostReason: 'COMPETITOR' } },
    ]);
  });

  it('should offer nothing to click without a deal', async () => {
    await render([], null);

    expect(buttons().every((button) => button.disabled)).toBe(true);
  });
});
