import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { render } from '@testing-library/react';
import { Provider as JotaiProvider } from 'jotai';
import { SOURCE_LOCALE } from 'twenty-shared/translations';
import { getLogoUrlFromDomainName } from 'twenty-shared/utils';
import { ThemeProvider } from 'twenty-ui/theme';

import { allowRequestsToTwentyIconsState } from '@/client-config/states/allowRequestsToTwentyIcons';
import { OnboardingImportPreviewCompanies } from '@/onboarding/components/import-contacts/OnboardingImportPreviewCompanies';
import { jotaiStore } from '@/ui/utilities/state/jotai/jotaiStore';
import { dynamicActivate } from '~/utils/i18n/dynamicActivate';

// The Avatar only mounts its image once it has loaded, which never happens
// in jsdom, so assert on the favicon URL being requested instead.
jest.mock('twenty-shared/utils', () => {
  const actual = jest.requireActual('twenty-shared/utils');
  return {
    ...actual,
    getLogoUrlFromDomainName: jest.fn(actual.getLogoUrlFromDomainName),
  };
});

dynamicActivate(SOURCE_LOCALE);

const renderPreview = (allowRequestsToTwentyIcons: boolean) => {
  jotaiStore.set(
    allowRequestsToTwentyIconsState.atom,
    allowRequestsToTwentyIcons,
  );

  return render(
    <JotaiProvider store={jotaiStore}>
      <I18nProvider i18n={i18n}>
        <ThemeProvider colorScheme="light">
          <OnboardingImportPreviewCompanies />
        </ThemeProvider>
      </I18nProvider>
    </JotaiProvider>,
  );
};

describe('OnboardingImportPreviewCompanies', () => {
  beforeEach(() => {
    jest.mocked(getLogoUrlFromDomainName).mockClear();
  });

  it('does not reference twenty-icons when requests to it are not allowed', () => {
    const { container } = renderPreview(false);

    expect(getLogoUrlFromDomainName).not.toHaveBeenCalled();
    expect(container.innerHTML).not.toContain('twenty-icons.com');
  });

  it('shows company favicons when requests to twenty-icons are allowed', () => {
    renderPreview(true);

    expect(getLogoUrlFromDomainName).toHaveBeenCalledWith('figma.com');
  });
});
