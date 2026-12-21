import { useEffect, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  navigate,
  useColorScheme,
  useTranslate,
} from 'twenty-sdk/front-component';
import {
  addWeeks,
  computeContactTimeline,
  CONTACT_EVENT_KINDS,
  type ContactEvent,
  type ContactEventKind,
  daysBetween,
  startOfWeek,
} from '../utils/compute-contact-timeline';
import {
  type ContactTimelineData,
  fetchContactTimelineData,
} from './contact-timeline-data';
import { getWidgetPalette, type WidgetPalette } from './widget-palette';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; data: ContactTimelineData };

type SortOrder = 'STALE' | 'NAME';

const WEEK_COUNT = 12;
const PAST_WEEK_COUNT = 8;
const PAGE_STEP_WEEKS = 4;
const ROW_STEP = 100;
const STALE_AFTER_DAYS = 30;
const LOST_AFTER_DAYS = 90;
const NAME_COLUMN_WIDTH = 220;
const LAST_CONTACT_COLUMN_WIDTH = 110;
const WEEK_COLUMN_MIN_WIDTH = 52;

const kindColor = (
  kind: ContactEventKind,
  palette: WidgetPalette,
  isOverdue: boolean,
): string => {
  switch (kind) {
    case 'EMAIL':
      return palette.bar;
    case 'MEETING':
      return '#9e77ed';
    case 'DONE':
      return palette.barDone;
    case 'PLANNED':
      return isOverdue ? palette.danger : palette.warning;
    case 'NOTE':
      return palette.textMuted;
  }
};

const ContactTimelineWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [weekOffset, setWeekOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('STALE');
  const [onlyOpenDealContacts, setOnlyOpenDealContacts] = useState(false);
  const [shownRowCount, setShownRowCount] = useState(ROW_STEP);

  useEffect(() => {
    let isCancelled = false;

    fetchContactTimelineData()
      .then((data) => {
        if (!isCancelled) {
          setState({ status: 'loaded', data });
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setState({ status: 'error' });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  if (state.status !== 'loaded') {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {state.status === 'loading'
          ? t('Loading')
          : t('Could not load the contacts')}
      </div>
    );
  }

  const kindLabels: Record<ContactEventKind, string> = {
    EMAIL: t('Email'),
    MEETING: t('Meeting'),
    DONE: t('Activity done'),
    PLANNED: t('Planned'),
    NOTE: t('Note'),
  };

  const now = new Date();
  const currentWeekStart = startOfWeek(now);
  const firstWeekStart = addWeeks(
    currentWeekStart,
    weekOffset * PAGE_STEP_WEEKS - PAST_WEEK_COUNT,
  );
  const weekStarts = Array.from({ length: WEEK_COUNT }, (_, index) =>
    addWeeks(firstWeekStart, index),
  );
  const { lastContactAtByPerson, cellsByPerson } = computeContactTimeline(
    state.data.events,
    firstWeekStart,
    WEEK_COUNT,
    now,
  );

  const normalizedSearch = search.trim().toLowerCase();
  const persons = state.data.persons
    .filter(
      (person) =>
        (!onlyOpenDealContacts ||
          state.data.openDealContactIds.has(person.id)) &&
        (normalizedSearch === '' ||
          person.name.toLowerCase().includes(normalizedSearch) ||
          (person.companyName ?? '').toLowerCase().includes(normalizedSearch)),
    )
    .sort((first, second) => {
      if (sortOrder === 'NAME') {
        return first.name.localeCompare(second.name, locale);
      }

      // Contacts that were reached once and went quiet come first, contacts
      // never reached at the end, so an imported list does not bury them.
      const firstContactAt = lastContactAtByPerson.get(first.id)?.getTime();
      const secondContactAt = lastContactAtByPerson.get(second.id)?.getTime();

      if (firstContactAt === undefined || secondContactAt === undefined) {
        return firstContactAt === secondContactAt
          ? first.name.localeCompare(second.name, locale)
          : firstContactAt === undefined
            ? 1
            : -1;
      }

      return firstContactAt - secondContactAt;
    });
  const shownPersons = persons.slice(0, shownRowCount);

  const lastContactText = (lastContactAt: Date | undefined) => {
    if (!lastContactAt) {
      return t('never');
    }

    const days = daysBetween(lastContactAt, now);

    return days === 0
      ? t('today')
      : days === 1
        ? t('yesterday')
        : t('{days} days ago', { days });
  };

  const lastContactColor = (lastContactAt: Date | undefined) => {
    if (!lastContactAt) {
      return palette.textMuted;
    }

    const days = daysBetween(lastContactAt, now);

    return days > LOST_AFTER_DAYS
      ? palette.danger
      : days > STALE_AFTER_DAYS
        ? palette.warning
        : palette.text;
  };

  const cellTitle = (events: ContactEvent[]) =>
    events
      .map(
        (event) =>
          `${new Date(event.at).toLocaleDateString(locale)} ${kindLabels[event.kind]}${
            event.title ? `: ${event.title}` : ''
          }`,
      )
      .join('\n');

  const gridTemplateColumns = `${NAME_COLUMN_WIDTH}px ${LAST_CONTACT_COLUMN_WIDTH}px repeat(${WEEK_COUNT}, minmax(${WEEK_COLUMN_MIN_WIDTH}px, 1fr))`;

  const controlStyle = {
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
    padding: '2px 8px',
  };

  const stickyCellStyle = (left: number) => ({
    background: palette.surface,
    left,
    position: 'sticky' as const,
    zIndex: 1,
  });

  return (
    <div
      style={{
        boxSizing: 'border-box',
        color: palette.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
        fontSize: 13,
        gap: 10,
        height: '100%',
        padding: 12,
        width: '100%',
      }}
    >
      <div
        style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 6 }}
      >
        <button
          type="button"
          style={controlStyle}
          title={t('Earlier')}
          onClick={() => setWeekOffset(weekOffset - 1)}
        >
          ‹
        </button>
        <button
          type="button"
          style={controlStyle}
          onClick={() => setWeekOffset(0)}
        >
          {t('Today')}
        </button>
        <button
          type="button"
          style={controlStyle}
          title={t('Later')}
          onClick={() => setWeekOffset(weekOffset + 1)}
        >
          ›
        </button>
        <input
          value={search}
          placeholder={t('Search')}
          onChange={(event) => {
            setSearch(event.target.value);
            setShownRowCount(ROW_STEP);
          }}
          style={{ ...controlStyle, cursor: 'text', minWidth: 160 }}
        />
        <select
          value={sortOrder}
          style={controlStyle}
          onChange={(event) => setSortOrder(event.target.value as SortOrder)}
        >
          <option value="STALE">{t('Longest without contact')}</option>
          <option value="NAME">{t('Name')}</option>
        </select>
        <label style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
          <input
            type="checkbox"
            checked={onlyOpenDealContacts}
            onChange={(event) => {
              setOnlyOpenDealContacts(event.target.checked);
              setShownRowCount(ROW_STEP);
            }}
          />
          {t('Only contacts of open deals')}
        </label>
        <span style={{ color: palette.textMuted, marginLeft: 'auto' }}>
          {t('Contacts: {count}', { count: persons.length })}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {CONTACT_EVENT_KINDS.map((kind) => (
          <span
            key={kind}
            style={{ alignItems: 'center', color: palette.textMuted, display: 'flex', gap: 4 }}
          >
            <span
              style={{
                background: kindColor(kind, palette, false),
                borderRadius: '50%',
                display: 'inline-block',
                height: 8,
                width: 8,
              }}
            />
            {kindLabels[kind]}
          </span>
        ))}
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns, minWidth: 'max-content' }}>
          <div
            style={{
              ...stickyCellStyle(0),
              borderBottom: `1px solid ${palette.border}`,
              fontWeight: 600,
              padding: '4px 6px',
            }}
          >
            {t('Contact')}
          </div>
          <div
            style={{
              ...stickyCellStyle(NAME_COLUMN_WIDTH),
              borderBottom: `1px solid ${palette.border}`,
              fontWeight: 600,
              padding: '4px 6px',
            }}
          >
            {t('Last contact')}
          </div>
          {weekStarts.map((weekStart) => {
            const isCurrentWeek =
              weekStart.getTime() === currentWeekStart.getTime();

            return (
              <div
                key={weekStart.toISOString()}
                style={{
                  borderBottom: `${isCurrentWeek ? 2 : 1}px solid ${
                    isCurrentWeek ? palette.bar : palette.border
                  }`,
                  color: isCurrentWeek ? palette.text : palette.textMuted,
                  fontSize: 11,
                  padding: '4px 2px',
                  textAlign: 'center',
                }}
              >
                {weekStart.toLocaleDateString(locale, {
                  day: '2-digit',
                  month: '2-digit',
                })}
              </div>
            );
          })}

          {shownPersons.map((person) => {
            const lastContactAt = lastContactAtByPerson.get(person.id);
            const cells = cellsByPerson.get(person.id);

            return [
              <button
                key={`${person.id}-name`}
                type="button"
                title={
                  person.companyName
                    ? `${person.name}, ${person.companyName}`
                    : person.name
                }
                onClick={() =>
                  navigate(AppPath.RecordShowPage, {
                    objectNameSingular: 'person',
                    objectRecordId: person.id,
                  })
                }
                style={{
                  ...stickyCellStyle(0),
                  border: 'none',
                  borderBottom: `1px solid ${palette.border}`,
                  color: palette.text,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 13,
                  overflow: 'hidden',
                  padding: '4px 6px',
                  textAlign: 'left',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {person.name}
                {person.companyName && (
                  <span style={{ color: palette.textMuted, marginLeft: 6 }}>
                    {person.companyName}
                  </span>
                )}
              </button>,
              <div
                key={`${person.id}-last`}
                style={{
                  ...stickyCellStyle(NAME_COLUMN_WIDTH),
                  borderBottom: `1px solid ${palette.border}`,
                  color: lastContactColor(lastContactAt),
                  padding: '4px 6px',
                  whiteSpace: 'nowrap',
                }}
              >
                {lastContactText(lastContactAt)}
              </div>,
              ...weekStarts.map((weekStart, weekIndex) => {
                const events = cells?.[weekIndex] ?? [];

                return (
                  <div
                    key={`${person.id}-${weekStart.toISOString()}`}
                    title={events.length > 0 ? cellTitle(events) : undefined}
                    style={{
                      alignItems: 'center',
                      borderBottom: `1px solid ${palette.border}`,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 2,
                      justifyContent: 'center',
                      padding: '4px 2px',
                    }}
                  >
                    {CONTACT_EVENT_KINDS.map((kind) => {
                      const kindEvents = events.filter(
                        (event) => event.kind === kind,
                      );

                      if (kindEvents.length === 0) {
                        return null;
                      }

                      const isOverdue = kindEvents.some(
                        (event) => new Date(event.at) < now,
                      );

                      return (
                        <span
                          key={kind}
                          style={{
                            background: kindColor(kind, palette, isOverdue),
                            borderRadius: 8,
                            color: '#ffffff',
                            fontSize: 10,
                            lineHeight: '14px',
                            minWidth: 8,
                            padding: kindEvents.length > 1 ? '0 4px' : 0,
                            textAlign: 'center',
                            height: kindEvents.length > 1 ? 14 : 8,
                          }}
                        >
                          {kindEvents.length > 1 ? kindEvents.length : ''}
                        </span>
                      );
                    })}
                  </div>
                );
              }),
            ];
          })}
        </div>

        {persons.length > shownRowCount && (
          <button
            type="button"
            style={{ ...controlStyle, marginTop: 8 }}
            onClick={() => setShownRowCount(shownRowCount + ROW_STEP)}
          >
            {t('Show more')} ({persons.length - shownRowCount})
          </button>
        )}
      </div>
    </div>
  );
};

export const CONTACT_TIMELINE_FRONT_COMPONENT_ID =
  '4aab3494-1976-448d-ad87-cd6037944190';

export default defineFrontComponent({
  universalIdentifier: CONTACT_TIMELINE_FRONT_COMPONENT_ID,
  name: 'Contact timeline',
  description:
    'Shows emails, meetings, activities and notes per contact by week and how long each contact has gone without contact.',
  component: ContactTimelineWidget,
});
