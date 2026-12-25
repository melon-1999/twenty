// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import dealReport from '../deal-report.front-component';
import forecastTimeline from '../forecast-timeline.front-component';
import salesFunnel from '../sales-funnel.front-component';

const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  AppPath: {},
  navigate: vi.fn(),
  useColorScheme: () => 'light',
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ query: queryMock }),
}));

vi.mock('../../utils/metadata-client', () => ({
  createMetadataClient: () => ({
    query: () => Promise.reject(new Error('not available')),
  }),
}));

const PAGE_SIZE = 200;

const mockRecords = (objectNameWithMore: string | null) =>
  queryMock.mockImplementation((selection: Record<string, unknown>) => {
    const [objectNamePlural] = Object.keys(selection);
    const hasNextPage = objectNamePlural === objectNameWithMore;

    return Promise.resolve({
      [objectNamePlural]: {
        edges: hasNextPage
          ? Array.from({ length: PAGE_SIZE }, (_, index) => ({
              node: { id: String(index), createdAt: '2026-01-01T00:00:00Z' },
            }))
          : [],
        pageInfo: { hasNextPage, endCursor: 'cursor' },
      },
    });
  });

describe('widgets with a record limit', () => {
  let container: HTMLDivElement;
  let root: Root;

  const renderWidget = async (widget: unknown) => {
    const { component: Widget } = widget as { component: ComponentType };

    await act(async () => root.render(<Widget />));
    await vi.waitFor(() => expect(container.textContent).not.toBe('Loading'));
  };
  const notice = () => container.querySelector('[role="status"]')?.textContent;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  });

  it.each([
    ['sales funnel', salesFunnel],
    ['forecast timeline', forecastTimeline],
    ['deal report', dealReport],
  ])('%s says when only 2,000 deals were loaded', async (_, widget) => {
    mockRecords('opportunities');

    await renderWidget(widget);

    expect(notice()).toContain('Unvollständig: Es wurden nur 2.000 Deals');
  });

  it('deal report says when the timeline was cut off', async () => {
    mockRecords('timelineActivities');

    await renderWidget(dealReport);

    expect(notice()).toContain('nur 3.000 Aktivitäten');
  });

  it.each([
    ['sales funnel', salesFunnel],
    ['forecast timeline', forecastTimeline],
    ['deal report', dealReport],
  ])('%s shows no notice for complete data', async (_, widget) => {
    mockRecords(null);

    await renderWidget(widget);

    expect(notice()).toBeUndefined();
  });
});
