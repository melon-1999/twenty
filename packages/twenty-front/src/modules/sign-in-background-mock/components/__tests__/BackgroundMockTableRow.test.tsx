import { render } from '@testing-library/react';
import { Provider as JotaiProvider } from 'jotai';
import { getLogoUrlFromDomainName } from 'twenty-shared/utils';
import { ThemeProvider } from 'twenty-ui/theme';

import { allowRequestsToTwentyIconsState } from '@/client-config/states/allowRequestsToTwentyIcons';
import { BackgroundMockTableRow } from '@/sign-in-background-mock/components/BackgroundMockTableRow';
import { type BackgroundMockCompany } from '@/sign-in-background-mock/constants/BackgroundMockCompanies';
import { jotaiStore } from '@/ui/utilities/state/jotai/jotaiStore';

// The Avatar only mounts its image once it has loaded, which never happens
// in jsdom, so assert on the favicon URL being requested instead.
jest.mock('twenty-shared/utils', () => {
  const actual = jest.requireActual('twenty-shared/utils');
  return {
    ...actual,
    getLogoUrlFromDomainName: jest.fn(actual.getLogoUrlFromDomainName),
  };
});

const company: BackgroundMockCompany = {
  id: 'acme',
  name: 'Acme',
  domainName: 'acme.com',
  createdBy: null,
  accountOwner: null,
  employees: 42,
  address: 'Berlin',
};

const renderRow = (allowRequestsToTwentyIcons: boolean) => {
  jotaiStore.set(
    allowRequestsToTwentyIconsState.atom,
    allowRequestsToTwentyIcons,
  );

  return render(
    <JotaiProvider store={jotaiStore}>
      <ThemeProvider colorScheme="light">
        <BackgroundMockTableRow company={company} />
      </ThemeProvider>
    </JotaiProvider>,
  );
};

describe('BackgroundMockTableRow', () => {
  beforeEach(() => {
    jest.mocked(getLogoUrlFromDomainName).mockClear();
  });

  it('does not reference twenty-icons when requests to it are not allowed', () => {
    const { container } = renderRow(false);

    expect(getLogoUrlFromDomainName).not.toHaveBeenCalled();
    expect(container.innerHTML).not.toContain('twenty-icons.com');
  });

  it('shows the company favicon when requests to twenty-icons are allowed', () => {
    renderRow(true);

    expect(getLogoUrlFromDomainName).toHaveBeenCalledWith('acme.com');
  });
});
