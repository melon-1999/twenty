import { useEffect, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  navigate,
  useColorScheme,
  useTranslate,
  useUserId,
} from 'twenty-sdk/front-component';
import {
  fetchNotifications,
  markNotificationsRead,
  type NotificationItem,
} from './notifications-data';
import { fetchCurrentMemberId } from './sales-inbox-data';
import { getWidgetPalette } from './widget-palette';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; memberId: string; notifications: NotificationItem[] };

const REFRESH_INTERVAL_MS = 60_000;

const NotificationsWidget = () => {
  const userId = useUserId();
  const colorScheme = useColorScheme();
  const palette = getWidgetPalette(colorScheme);
  const { t, locale } = useTranslate();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [isShowingAll, setIsShowingAll] = useState(false);

  const load = async () => {
    try {
      const memberId = await fetchCurrentMemberId(userId);

      if (!memberId) {
        setState({ status: 'error' });

        return;
      }

      setState({
        status: 'loaded',
        memberId,
        notifications: await fetchNotifications(memberId),
      });
    } catch {
      setState({ status: 'error' });
    }
  };

  // New notifications come from server events, which this page cannot hear.
  useEffect(() => {
    void load();

    const interval = setInterval(() => void load(), REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [userId]);

  if (state.status === 'loading') {
    return (
      <div style={{ color: palette.textMuted, padding: 12 }}>
        {t('Loading')}
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div style={{ color: palette.danger, padding: 12 }}>
        {t('Notifications could not be loaded.')}
      </div>
    );
  }

  const unread = state.notifications.filter(
    (notification) => notification.readAt === null,
  );
  const shown = isShowingAll ? state.notifications : unread;

  const markRead = async (ids: string[]) => {
    await markNotificationsRead(ids);

    const readAt = new Date().toISOString();

    setState({
      ...state,
      notifications: state.notifications.map((notification) =>
        ids.includes(notification.id) && notification.readAt === null
          ? { ...notification, readAt }
          : notification,
      ),
    });
  };

  const open = async (notification: NotificationItem) => {
    if (notification.readAt === null) {
      await markRead([notification.id]);
    }

    if (notification.recordObject && notification.recordId) {
      navigate(AppPath.RecordShowPage, {
        objectNameSingular: notification.recordObject,
        objectRecordId: notification.recordId,
      });
    }
  };

  const buttonStyle = (isActive: boolean) => ({
    background: isActive ? palette.bar : 'transparent',
    border: `1px solid ${isActive ? palette.bar : palette.border}`,
    borderRadius: 4,
    color: isActive ? '#ffffff' : palette.text,
    cursor: 'pointer',
    padding: '4px 10px',
  });

  return (
    <div
      style={{
        color: palette.text,
        display: 'flex',
        flexDirection: 'column',
        fontSize: 13,
        gap: 10,
        padding: 12,
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
        <button
          type="button"
          style={buttonStyle(!isShowingAll)}
          onClick={() => setIsShowingAll(false)}
        >
          {t('Unread ({count})', { count: unread.length })}
        </button>
        <button
          type="button"
          style={buttonStyle(isShowingAll)}
          onClick={() => setIsShowingAll(true)}
        >
          {t('All')}
        </button>
        <span style={{ flex: 1 }} />
        {unread.length > 0 && (
          <button
            type="button"
            style={buttonStyle(false)}
            onClick={() => void markRead(unread.map((item) => item.id))}
          >
            {t('Mark all as read')}
          </button>
        )}
      </div>
      {shown.length === 0 && (
        <div style={{ color: palette.textMuted }}>
          {isShowingAll ? t('No notifications yet.') : t('Nothing new.')}
        </div>
      )}
      {shown.map((notification) => (
        <button
          key={notification.id}
          type="button"
          onClick={() => void open(notification)}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: `1px solid ${palette.border}`,
            borderLeft: `3px solid ${notification.readAt === null ? palette.bar : 'transparent'}`,
            color: palette.text,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            padding: '6px 10px',
            textAlign: 'left',
          }}
        >
          <span style={{ display: 'flex', gap: 8, width: '100%' }}>
            <span
              style={{
                flex: 1,
                fontWeight: notification.readAt === null ? 600 : 400,
              }}
            >
              {notification.name}
            </span>
            <span style={{ color: palette.textMuted, whiteSpace: 'nowrap' }}>
              {new Date(notification.createdAt).toLocaleString(locale, {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </span>
          {notification.body && (
            <span style={{ color: palette.textMuted, whiteSpace: 'pre-line' }}>
              {notification.body}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

export const NOTIFICATIONS_FRONT_COMPONENT_ID =
  '7443f548-c8a9-4bd1-a58a-787da3e2d067';

export default defineFrontComponent({
  universalIdentifier: NOTIFICATIONS_FRONT_COMPONENT_ID,
  name: 'Notifications',
  description:
    'Lists the notifications of the signed-in member: deal changes, assignments and emails waiting for an answer.',
  component: NotificationsWidget,
});
