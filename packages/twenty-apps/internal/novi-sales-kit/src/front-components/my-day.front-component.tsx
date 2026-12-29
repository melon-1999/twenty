import { type ReactNode, useEffect, useRef, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  enqueueSnackbar,
  navigate,
  useColorScheme,
  useTranslate,
  useUserId,
} from 'twenty-sdk/front-component';
import {
  fetchMyDay,
  getQuoteExpiry,
  isOverdue,
  markTaskDone,
  type MyDay,
  type MyDayQuote,
  type MyDaySection,
} from './my-day-data';
import {
  markNotificationsRead,
  type NotificationItem,
} from './notifications-data';
import { fetchCurrentMemberId } from './sales-inbox-data';
import { getWidgetPalette, type WidgetPalette } from './widget-palette';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; day: MyDay };

const REFRESH_INTERVAL_MS = 60_000;
const COLLAPSED_COUNT = 6;

type CardProps<TRecord> = {
  title: string;
  section: MyDaySection<TRecord> | null;
  emptyText: string;
  errorText: string;
  showMoreText: string;
  palette: WidgetPalette;
  action?: ReactNode;
  renderRecord: (record: TRecord) => ReactNode;
};

const Card = <TRecord extends { id: string }>({
  title,
  section,
  emptyText,
  errorText,
  showMoreText,
  palette,
  action,
  renderRecord,
}: CardProps<TRecord>) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const records = section?.records ?? [];
  const shownRecords = isExpanded ? records : records.slice(0, COLLAPSED_COUNT);

  return (
    <section
      aria-label={title}
      style={{
        border: `1px solid ${palette.border}`,
        borderRadius: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        minWidth: 0,
        padding: 12,
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
        {section !== null && (
          <span
            style={{
              background: records.length > 0 ? palette.bar : palette.track,
              borderRadius: 10,
              color: records.length > 0 ? '#ffffff' : palette.textMuted,
              fontSize: 12,
              padding: '1px 8px',
            }}
          >
            {records.length}
            {section.isTruncated ? '+' : ''}
          </span>
        )}
        <span style={{ flex: 1 }} />
        {action}
      </div>
      {section === null && (
        <span style={{ color: palette.danger }}>{errorText}</span>
      )}
      {section !== null && records.length === 0 && (
        <span style={{ color: palette.textMuted }}>{emptyText}</span>
      )}
      {shownRecords.map((record) => (
        <div
          key={record.id}
          style={{
            alignItems: 'center',
            borderTop: `1px solid ${palette.border}`,
            display: 'flex',
            gap: 8,
            paddingTop: 6,
          }}
        >
          {renderRecord(record)}
        </div>
      ))}
      {records.length > shownRecords.length && (
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          style={{
            background: 'transparent',
            border: 'none',
            color: palette.textMuted,
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 12,
            padding: '4px 0 0',
            textAlign: 'left',
          }}
        >
          {showMoreText} ({records.length - shownRecords.length})
        </button>
      )}
    </section>
  );
};

type RecordLinkProps = {
  label: string;
  detail?: string | null;
  detailColor?: string;
  palette: WidgetPalette;
  onClick: () => void;
};

const RecordLink = ({
  label,
  detail,
  detailColor,
  palette,
  onClick,
}: RecordLinkProps) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      background: 'transparent',
      border: 'none',
      color: palette.text,
      cursor: 'pointer',
      display: 'flex',
      flex: 1,
      flexDirection: 'column',
      fontFamily: 'inherit',
      fontSize: 13,
      gap: 2,
      minWidth: 0,
      overflowWrap: 'anywhere',
      padding: 0,
      textAlign: 'left',
    }}
  >
    <span>{label}</span>
    {detail && (
      <span style={{ color: detailColor ?? palette.textMuted, fontSize: 12 }}>
        {detail}
      </span>
    )}
  </button>
);

const MyDayWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const userId = useUserId();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [isBusy, setIsBusy] = useState(false);
  // Only the latest load may write, or a slow one could bring back a task
  // that was completed in the meantime.
  const latestLoadRef = useRef(0);

  const load = async () => {
    const loadId = ++latestLoadRef.current;
    const nextState = await fetchCurrentMemberId(userId)
      .then(async (memberId): Promise<LoadState> =>
        memberId
          ? { status: 'loaded', day: await fetchMyDay(memberId, new Date()) }
          : { status: 'error' },
      )
      .catch((): LoadState => ({ status: 'error' }));

    if (loadId === latestLoadRef.current) {
      setState(nextState);
    }
  };

  // Tasks, emails and notifications change on the server, which this page
  // cannot hear.
  useEffect(() => {
    if (!userId) {
      return;
    }

    void load();

    const interval = setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        void load();
      }
    }, REFRESH_INTERVAL_MS);

    return () => {
      latestLoadRef.current++;
      clearInterval(interval);
    };
  }, [userId]);

  const run = async (action: () => Promise<void>) => {
    setIsBusy(true);

    try {
      await action();
      await load();
    } catch {
      await enqueueSnackbar({
        message: t('That did not work'),
        variant: 'error',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const buttonStyle = {
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    cursor: isBusy ? 'default' : 'pointer',
    flexShrink: 0,
    fontFamily: 'inherit',
    fontSize: 12,
    padding: '4px 10px',
  };

  if (state.status === 'loading') {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {t('Loading')}
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div style={{ color: palette.danger, fontSize: 13, padding: 12 }}>
        {t('Your day could not be loaded')}{' '}
        <button
          type="button"
          disabled={isBusy}
          style={buttonStyle}
          onClick={() => void run(async () => undefined)}
        >
          {t('Refresh')}
        </button>
      </div>
    );
  }

  const { tasks, dealsToAnswer, inquiries, quotes, notifications } = state.day;
  const now = new Date();

  const openRecord = (objectNameSingular: string, objectRecordId: string) =>
    void navigate(AppPath.RecordShowPage, {
      objectNameSingular,
      objectRecordId,
    });

  const openNotification = async (notification: NotificationItem) => {
    if (!notification.recordObject || !notification.recordId) {
      return run(() => markNotificationsRead([notification.id]));
    }

    await markNotificationsRead([notification.id]).catch(() => undefined);
    openRecord(notification.recordObject, notification.recordId);
  };

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString(locale, {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

  // A plain date has no time zone; UTC keeps it from moving to the day before.
  const formatDay = (date: string) =>
    new Date(date.slice(0, 10)).toLocaleDateString(locale, {
      timeZone: 'UTC',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  const describeQuote = ({ opportunity, validUntil }: MyDayQuote): string => {
    const validity =
      validUntil === null
        ? null
        : getQuoteExpiry(validUntil, now) === 'EXPIRED'
          ? t('Expired on {date}', { date: formatDay(validUntil) })
          : t('Valid until {date}', { date: formatDay(validUntil) });

    return [opportunity?.name, validity].filter((part) => part).join(' · ');
  };

  const quoteColors = {
    EXPIRED: palette.danger,
    EXPIRES_SOON: palette.warning,
    OPEN: palette.textMuted,
  };
  const untitled = t('Untitled');
  const cardTexts = {
    errorText: t('Could not be loaded'),
    showMoreText: t('Show more'),
    palette,
  };

  return (
    <div
      style={{
        boxSizing: 'border-box',
        color: palette.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        gap: 12,
        padding: 12,
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
        <span style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>
          {now.toLocaleDateString(locale, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </span>
        <button
          type="button"
          disabled={isBusy}
          style={buttonStyle}
          onClick={() => void run(async () => undefined)}
        >
          {t('Refresh')}
        </button>
      </div>
      <div
        style={{
          alignItems: 'start',
          display: 'grid',
          gap: 12,
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        }}
      >
        <Card
          {...cardTexts}
          title={t('Overdue and due today')}
          section={tasks}
          emptyText={t('No tasks due')}
          renderRecord={(task) => (
            <>
              <RecordLink
                label={task.title || untitled}
                detail={[formatDateTime(task.dueAt), task.missingFields]
                  .filter((part) => part)
                  .join(' · ')}
                detailColor={
                  isOverdue(task.dueAt, now) ? palette.danger : undefined
                }
                palette={palette}
                onClick={() => openRecord('task', task.id)}
              />
              <button
                type="button"
                disabled={isBusy}
                style={buttonStyle}
                onClick={() => void run(() => markTaskDone(task.id))}
              >
                {t('Done')}
              </button>
            </>
          )}
        />
        <Card
          {...cardTexts}
          title={t('Waiting for a reply')}
          section={dealsToAnswer}
          emptyText={t('All emails answered')}
          renderRecord={(deal) => (
            <RecordLink
              label={deal.name || untitled}
              detail={deal.company?.name}
              palette={palette}
              onClick={() => openRecord('opportunity', deal.id)}
            />
          )}
        />
        <Card
          {...cardTexts}
          title={t('New inquiries')}
          section={inquiries}
          emptyText={t('No new inquiries')}
          renderRecord={(inquiry) => (
            <RecordLink
              label={inquiry.name || untitled}
              detail={[
                inquiry.objectNameSingular === 'lead' ? t('Lead') : t('Deal'),
                inquiry.companyName,
                formatDateTime(inquiry.createdAt),
              ]
                .filter((part) => part)
                .join(' · ')}
              palette={palette}
              onClick={() => openRecord(inquiry.objectNameSingular, inquiry.id)}
            />
          )}
        />
        <Card
          {...cardTexts}
          title={t('Open quotes')}
          section={quotes}
          emptyText={t('No open quotes')}
          renderRecord={(quote) => (
            <RecordLink
              label={quote.name || untitled}
              detail={describeQuote(quote)}
              detailColor={quoteColors[getQuoteExpiry(quote.validUntil, now)]}
              palette={palette}
              onClick={() => openRecord('quote', quote.id)}
            />
          )}
        />
        <Card
          {...cardTexts}
          title={t('Unread notifications')}
          section={notifications}
          emptyText={t('Nothing new.')}
          action={
            notifications !== null &&
            notifications.records.length > 0 && (
              <button
                type="button"
                disabled={isBusy}
                style={buttonStyle}
                onClick={() =>
                  void run(() =>
                    markNotificationsRead(
                      notifications.records.map(({ id }) => id),
                    ),
                  )
                }
              >
                {t('Mark all as read')}
              </button>
            )
          }
          renderRecord={(notification) => (
            <RecordLink
              label={notification.name || untitled}
              detail={notification.body}
              palette={palette}
              onClick={() => void openNotification(notification)}
            />
          )}
        />
      </div>
    </div>
  );
};

export const MY_DAY_FRONT_COMPONENT_ID = 'a94401aa-4965-4ebd-a87a-d8c419b5562c';

export default defineFrontComponent({
  universalIdentifier: MY_DAY_FRONT_COMPONENT_ID,
  name: 'My day',
  description:
    'Brings together the due tasks, unanswered emails, new inquiries, open quotes and unread notifications of the signed-in member.',
  component: MyDayWidget,
});
