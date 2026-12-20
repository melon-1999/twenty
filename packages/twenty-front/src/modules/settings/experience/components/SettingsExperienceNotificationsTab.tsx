import { useLingui } from '@lingui/react/macro';
import { PRODUCT_BRANDING } from 'twenty-shared/constants';
import { Section } from 'twenty-ui/components/layout';
import { Card } from 'twenty-ui/primitives/surfaces';

import { useIsInboxWebPushEnabled } from '@/inbox/hooks/useIsInboxWebPushEnabled';
import { SettingsCardSeparator } from '@/settings/components/SettingsCardSeparator';
import { BrowserNotificationPermissionCardContent } from '@/settings/experience/components/BrowserNotificationPermissionCardContent';
import { InboxNotificationPreferences } from '@/settings/experience/components/InboxNotificationPreferences';
import { InboxNotificationPreviewSwitch } from '@/settings/experience/components/InboxNotificationPreviewSwitch';

export const SettingsExperienceNotificationsTab = () => {
  const { t } = useLingui();
  const isInboxWebPushEnabled = useIsInboxWebPushEnabled();

  return (
    <>
      <Section.Root>
        <Section.Header
          title={t`Push notifications`}
          description={t`Get push notifications on this device when you are not looking at ${PRODUCT_BRANDING.name}`}
        />
        <Card.Root fullWidth>
          <BrowserNotificationPermissionCardContent />
          {isInboxWebPushEnabled && (
            <>
              <SettingsCardSeparator />
              <InboxNotificationPreviewSwitch />
            </>
          )}
        </Card.Root>
      </Section.Root>
      {isInboxWebPushEnabled && (
        <Section.Root>
          <Section.Header
            title={t`Inbox`}
            description={t`Choose how each chat shows in the app and when to get a push notification. Applies to every device`}
          />
          <InboxNotificationPreferences />
        </Section.Root>
      )}
    </>
  );
};
