import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { render, screen } from '@testing-library/react';
import { type ReactNode } from 'react';
import { SOURCE_LOCALE } from 'twenty-shared/translations';
import { Dropdown } from 'twenty-ui/components/navigation';
import { ThemeProvider } from 'twenty-ui/theme';

import { allowRequestsToTwentyIconsState } from '@/client-config/states/allowRequestsToTwentyIcons';
import { getAvatarUrl } from '@/object-metadata/utils/getAvatarUrl';
import { RecordTableWidgetRelationPickerDropdownContent } from '@/object-record/record-table-widget/components/RecordTableWidgetRelationPickerDropdownContent';
import { DropdownComponentInstanceContext } from '@/ui/layout/dropdown/contexts/DropdownComponentInstanceContext';
import { getJestMetadataAndApolloMocksWrapper } from '~/testing/jest/getJestMetadataAndApolloMocksWrapper';
import { dynamicActivate } from '~/utils/i18n/dynamicActivate';

dynamicActivate(SOURCE_LOCALE);

const company = {
  __typename: 'Company',
  id: '20202020-3ec3-4fe3-8997-b76aa0bfa408',
  name: 'Acme',
  domainName: {
    primaryLinkUrl: 'https://acme.com',
    primaryLinkLabel: '',
    secondaryLinks: [],
  },
};

jest.mock('@/object-record/hooks/useFindManyRecords', () => ({
  useFindManyRecords: ({ skip }: { skip?: boolean }) => ({
    loading: false,
    records: skip === true ? [] : [company],
  }),
}));

// The Avatar only mounts its image once it has loaded, which never happens
// in jsdom, so the allowed case asserts on the flag reaching the URL builder.
jest.mock('@/object-metadata/utils/getAvatarUrl', () => {
  const actual = jest.requireActual('@/object-metadata/utils/getAvatarUrl');
  return { ...actual, getAvatarUrl: jest.fn(actual.getAvatarUrl) };
});

const renderPicker = (allowRequestsToTwentyIcons: boolean) => {
  const MetadataWrapper = getJestMetadataAndApolloMocksWrapper({
    apolloMocks: [],
    onInitializeJotaiStore: (store) => {
      store.set(
        allowRequestsToTwentyIconsState.atom,
        allowRequestsToTwentyIcons,
      );
    },
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <MetadataWrapper>
      <I18nProvider i18n={i18n}>
        <ThemeProvider colorScheme="light">
          <DropdownComponentInstanceContext.Provider
            value={{ instanceId: 'relation-picker-dropdown' }}
          >
            <Dropdown.Root type="picker">{children}</Dropdown.Root>
          </DropdownComponentInstanceContext.Provider>
        </ThemeProvider>
      </I18nProvider>
    </MetadataWrapper>
  );

  return render(
    <RecordTableWidgetRelationPickerDropdownContent
      objectNameSingular="company"
      recordsFilter={{}}
      onRelationRecordSelected={jest.fn()}
    />,
    { wrapper: Wrapper },
  );
};

describe('RecordTableWidgetRelationPickerDropdownContent', () => {
  it('does not reference twenty-icons when requests to it are not allowed', async () => {
    const { container } = renderPicker(false);

    expect(await screen.findByText('Acme')).toBeInTheDocument();
    expect(container.innerHTML).not.toContain('twenty-icons.com');
  });

  it('shows company favicons when requests to twenty-icons are allowed', async () => {
    renderPicker(true);

    expect(await screen.findByText('Acme')).toBeInTheDocument();
    expect(getAvatarUrl).toHaveBeenLastCalledWith(
      'company',
      expect.objectContaining({ id: company.id }),
      expect.anything(),
      true,
    );
  });
});
