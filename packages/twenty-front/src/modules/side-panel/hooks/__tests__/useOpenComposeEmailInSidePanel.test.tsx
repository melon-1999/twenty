import { act, renderHook } from '@testing-library/react';
import { createStore, Provider as JotaiProvider } from 'jotai';
import { type ReactNode } from 'react';
import { SidePanelPages } from 'twenty-shared/types';

import { useOpenComposeEmailInSidePanel } from '@/side-panel/hooks/useOpenComposeEmailInSidePanel';
import { composeEmailContextRecordComponentState } from '@/side-panel/pages/compose-email/states/composeEmailContextRecordComponentState';
import { composeEmailDefaultAttachmentsComponentState } from '@/side-panel/pages/compose-email/states/composeEmailDefaultAttachmentsComponentState';
import { composeEmailDefaultBodyComponentState } from '@/side-panel/pages/compose-email/states/composeEmailDefaultBodyComponentState';

const mockNavigateSidePanelMenu = jest.fn();

jest.mock('@/side-panel/hooks/useSidePanelMenu', () => ({
  useSidePanelMenu: () => ({
    navigateSidePanelMenu: mockNavigateSidePanelMenu,
  }),
}));

const openComposer = (
  params: Parameters<
    ReturnType<
      typeof useOpenComposeEmailInSidePanel
    >['openComposeEmailInSidePanel']
  >[0],
) => {
  const store = createStore();
  const { result } = renderHook(() => useOpenComposeEmailInSidePanel(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <JotaiProvider store={store}>{children}</JotaiProvider>
    ),
  });

  act(() => {
    result.current.openComposeEmailInSidePanel(params);
  });

  const { page, pageId: instanceId } =
    mockNavigateSidePanelMenu.mock.calls[0][0];

  return {
    page,
    body: store.get(
      composeEmailDefaultBodyComponentState.atomFamily({ instanceId }),
    ),
    attachments: store.get(
      composeEmailDefaultAttachmentsComponentState.atomFamily({ instanceId }),
    ),
    contextRecord: store.get(
      composeEmailContextRecordComponentState.atomFamily({ instanceId }),
    ),
  };
};

describe('useOpenComposeEmailInSidePanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should hand the prefilled values and context record to the opened page', () => {
    const defaultAttachments = [{ id: 'file-1', name: 'A26-1102.pdf' }];
    const contextRecord = {
      objectNameSingular: 'opportunity',
      recordId: 'opportunity-1',
    };

    expect(
      openComposer({
        connectedAccountId: 'account-1',
        defaultBody: 'Our quote',
        defaultAttachments,
        contextRecord,
      }),
    ).toEqual({
      page: SidePanelPages.ComposeEmail,
      body: 'Our quote',
      attachments: defaultAttachments,
      contextRecord,
    });
  });

  it('should open an empty composer when nothing is prefilled', () => {
    expect(openComposer({ connectedAccountId: 'account-1' })).toEqual({
      page: SidePanelPages.ComposeEmail,
      body: '',
      attachments: [],
      contextRecord: null,
    });
  });
});
