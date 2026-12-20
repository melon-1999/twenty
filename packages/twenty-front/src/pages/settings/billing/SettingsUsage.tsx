import { Trans, useLingui } from '@lingui/react/macro';
import { SettingsUsageAnalyticsSection } from '@/settings/usage/components/SettingsUsageAnalyticsSection';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { SETTINGS_BILLING_PAGE } from '@/settings/billing/constants/SettingsBillingPage';
import { getSettingsPath, isDefined } from 'twenty-shared/utils';
import { SettingsPath } from 'twenty-shared/types';
import { Navigate } from 'react-router-dom';
import { billingState } from '@/client-config/states/billingState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';

export const SettingsUsage = () => {
  const billing = useAtomStateValue(billingState);
  const { t } = useLingui();

  if (isDefined(billing) && !billing.isBillingEnabled) {
    return <Navigate to={getSettingsPath(SettingsPath.General)} replace />;
  }

  return (
    <SettingsPageLayout
      title={t`Usage`}
      links={[
        {
          children: <Trans>Workspace</Trans>,
          href: getSettingsPath(SettingsPath.General),
        },
        {
          children: t(SETTINGS_BILLING_PAGE.label),
          href: getSettingsPath(SettingsPath.Billing),
        },
        { children: <Trans>Usage</Trans> },
      ]}
    >
      <SettingsPageContainer>
        <SettingsUsageAnalyticsSection />
      </SettingsPageContainer>
    </SettingsPageLayout>
  );
};
