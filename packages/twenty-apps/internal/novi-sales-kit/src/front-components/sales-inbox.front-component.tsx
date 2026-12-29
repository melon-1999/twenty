import { useEffect, useRef, useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  AppPath,
  enqueueSnackbar,
  navigate,
  openSidePanelPage,
  SidePanelPages,
  useColorScheme,
  useTranslate,
  useUserId,
} from 'twenty-sdk/front-component';
import {
  buildInboxThreads,
  type InboxMessage,
  type InboxThread,
  isWaitingForContactReply,
  NO_REPLY_RANGES,
  type NoReplyRange,
} from '../utils/build-inbox-threads';
import {
  collectLabels,
  INBOX_FOLDERS,
  type InboxFolder,
  isInFolder,
  isThreadUnread,
  type ThreadState,
} from '../utils/inbox-thread-state';
import {
  createDealFromThread,
  createLeadFromContact,
  fetchCurrentMemberId,
  fetchDealsByThreadId,
  fetchInboxMessages,
  fetchMessageAttachments,
  type InboxAttachment,
  fetchMyConnectedAccountId,
  fetchOpenDealsOfContact,
  fetchThreadStates,
  type InboxDeal,
  linkThreadToDeal,
  saveThreadState,
  unlinkThreadFromDeal,
} from './sales-inbox-data';
import {
  buildArchiveData,
  isReturnedFromArchive,
  mergeRefreshedMessages,
  surfaceReturnedThreads,
} from './sales-inbox-refresh';
import { getWidgetPalette } from './widget-palette';

type InboxFilter = 'all' | 'waiting' | 'noReply' | 'unlinked';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'loaded';
      messages: InboxMessage[];
      endCursor: string | null;
      threads: InboxThread[];
      dealsByThreadId: Record<string, InboxDeal[]>;
      memberId: string | undefined;
      statesByThreadId: Record<string, ThreadState>;
    };

const ALL_LABELS = '';
const REFRESH_INTERVAL_MS = 60_000;
const REFRESH_PAGES = 1;

const FILTERS: InboxFilter[] = ['all', 'waiting', 'noReply', 'unlinked'];

const SalesInboxWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const userId = useUserId();
  const [folder, setFolder] = useState<InboxFolder>('inbox');
  const [labelFilter, setLabelFilter] = useState(ALL_LABELS);
  const [labelDraft, setLabelDraft] = useState('');
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [filter, setFilter] = useState<InboxFilter>('all');
  const [noReplyRange, setNoReplyRange] = useState<NoReplyRange>('4-7');
  const [search, setSearch] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const selectedThreadIdRef = useRef<string | null>(null);
  const [contactDeals, setContactDeals] = useState<InboxDeal[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [attachments, setAttachments] = useState<InboxAttachment[]>([]);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const isLoadingRef = useRef(false);
  // Raised by every load and every change, so a load that read the data
  // before a change was saved cannot overwrite it.
  const dataVersionRef = useRef(0);

  const loadInbox = async (maxPages?: number) => {
    const version = ++dataVersionRef.current;

    isLoadingRef.current = true;

    try {
      const page = await fetchInboxMessages(null, maxPages);
      const threadIds = buildInboxThreads(page.messages).map(
        (thread) => thread.id,
      );
      const [fetchedDeals, memberId] = await Promise.all([
        fetchDealsByThreadId(threadIds),
        fetchCurrentMemberId(userId),
      ]);
      const states = memberId ? await fetchThreadStates(memberId) : [];

      if (version !== dataVersionRef.current) {
        return;
      }

      const dealsByThreadId: Record<string, InboxDeal[]> = Object.fromEntries(
        threadIds.map((threadId) => [threadId, fetchedDeals[threadId] ?? []]),
      );

      setState((current) => {
        const isLoaded = current.status === 'loaded';
        const { messages, endCursor } = isLoaded
          ? mergeRefreshedMessages(current, page)
          : page;

        return {
          status: 'loaded',
          messages,
          endCursor,
          threads: buildInboxThreads(messages),
          dealsByThreadId: isLoaded
            ? { ...current.dealsByThreadId, ...dealsByThreadId }
            : dealsByThreadId,
          memberId,
          statesByThreadId: Object.fromEntries(
            states.map((threadState) => [
              threadState.messageThreadId,
              threadState,
            ]),
          ),
        };
      });
    } finally {
      isLoadingRef.current = false;
    }
  };

  // New emails come from the mailbox sync, which this page cannot hear.
  useEffect(() => {
    loadInbox().catch(() =>
      setState((current) =>
        current.status === 'loaded' ? current : { status: 'error' },
      ),
    );

    const interval = setInterval(() => {
      if (document.visibilityState !== 'hidden' && !isLoadingRef.current) {
        loadInbox(REFRESH_PAGES).catch(() => undefined);
      }
    }, REFRESH_INTERVAL_MS);

    return () => {
      dataVersionRef.current++;
      clearInterval(interval);
    };
  }, [userId]);

  const refresh = () => {
    setIsRefreshing(true);
    loadInbox(state.status === 'loaded' ? REFRESH_PAGES : undefined)
      .catch(() =>
        enqueueSnackbar({
          message: t('Could not load the emails'),
          variant: 'error',
        }),
      )
      .finally(() => setIsRefreshing(false));
  };

  if (state.status !== 'loaded') {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {state.status === 'loading'
          ? t('Loading')
          : t('Could not load the emails')}
        {state.status === 'error' && (
          <button
            type="button"
            disabled={isRefreshing}
            onClick={refresh}
            style={{
              background: 'transparent',
              border: `1px solid ${palette.border}`,
              borderRadius: 4,
              color: palette.text,
              cursor: isRefreshing ? 'default' : 'pointer',
              fontFamily: 'inherit',
              fontSize: 12,
              marginLeft: 8,
              padding: '4px 10px',
            }}
          >
            {isRefreshing ? t('Loading') : t('Refresh')}
          </button>
        )}
      </div>
    );
  }

  const { threads, dealsByThreadId, memberId } = state;
  const statesByThreadId = surfaceReturnedThreads(
    threads,
    state.statesByThreadId,
  );
  const labels = collectLabels(Object.values(statesByThreadId));
  const folderLabels: Record<InboxFolder, string> = {
    inbox: t('Inbox'),
    sent: t('Sent'),
    archive: t('Archive'),
  };
  const filterLabels: Record<InboxFilter, string> = {
    all: t('All'),
    waiting: t('Waiting for a reply'),
    noReply: t('No answer from contact'),
    unlinked: t('Without deal'),
  };
  const normalizedSearch = search.trim().toLowerCase();
  const now = new Date();
  const visibleThreads = threads.filter(
    (thread) =>
      isInFolder(thread, statesByThreadId[thread.id], folder) &&
      (labelFilter === ALL_LABELS ||
        statesByThreadId[thread.id]?.label?.trim() === labelFilter) &&
      (filter !== 'waiting' || thread.isLastIncoming) &&
      (filter !== 'noReply' ||
        isWaitingForContactReply(thread, noReplyRange, now)) &&
      (filter !== 'unlinked' ||
        (dealsByThreadId[thread.id] ?? []).length === 0) &&
      (normalizedSearch === '' ||
        `${thread.subject} ${thread.contact?.displayName ?? ''} ${thread.contact?.handle ?? ''}`
          .toLowerCase()
          .includes(normalizedSearch)),
  );
  const selectedThread =
    threads.find((thread) => thread.id === selectedThreadId) ?? null;
  const selectedDeals = selectedThread
    ? (dealsByThreadId[selectedThread.id] ?? [])
    : [];
  const linkableDeals = contactDeals.filter(
    (deal) => !selectedDeals.some((linkedDeal) => linkedDeal.id === deal.id),
  );

  const formatDate = (date: string | null) =>
    date === null
      ? ''
      : new Date(date).toLocaleString(locale, {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });

  const updateThreadState = (
    thread: InboxThread,
    data: Partial<Pick<ThreadState, 'isArchived' | 'label' | 'readAt'>>,
  ): Promise<void> => {
    if (!memberId) {
      return Promise.resolve();
    }

    dataVersionRef.current++;

    return saveThreadState({
      memberId,
      thread,
      existing: statesByThreadId[thread.id],
      data,
    }).then((saved) => {
      dataVersionRef.current++;
      setState((current) =>
        current.status === 'loaded'
          ? {
              ...current,
              statesByThreadId: {
                ...current.statesByThreadId,
                [thread.id]: saved,
              },
            }
          : current,
      );
    });
  };

  const selectThread = (thread: InboxThread) => {
    selectedThreadIdRef.current = thread.id;
    setSelectedThreadId(thread.id);
    setLabelDraft(statesByThreadId[thread.id]?.label ?? '');
    setContactDeals([]);
    setAttachments([]);

    fetchMessageAttachments(thread.messages.map((message) => message.id))
      .then((loadedAttachments) => {
        if (selectedThreadIdRef.current === thread.id) {
          setAttachments(loadedAttachments);
        }
      })
      .catch(() => undefined);

    if (isThreadUnread(thread, statesByThreadId[thread.id])) {
      // Reading moves the time the archive is compared with, so a returned
      // thread has to leave the archive for good here.
      updateThreadState(thread, {
        readAt: new Date().toISOString(),
        ...(isReturnedFromArchive(thread, state.statesByThreadId[thread.id])
          ? { isArchived: false }
          : {}),
      }).catch(() => undefined);
    }

    fetchOpenDealsOfContact(thread.contact)
      .then((loadedDeals) => {
        if (selectedThreadIdRef.current === thread.id) {
          setContactDeals(loadedDeals);
        }
      })
      .catch(() => undefined);
  };

  const loadOlderMessages = () =>
    run(async () => {
      if (state.endCursor === null) {
        return;
      }

      const page = await fetchInboxMessages(state.endCursor);
      const newThreadIds = buildInboxThreads(page.messages)
        .map((thread) => thread.id)
        .filter((threadId) => !(threadId in state.dealsByThreadId));
      const newDeals = await fetchDealsByThreadId(newThreadIds);

      setState((current) => {
        if (current.status !== 'loaded') {
          return current;
        }

        const messages = [...current.messages, ...page.messages];

        return {
          ...current,
          messages,
          endCursor: page.endCursor,
          threads: buildInboxThreads(messages),
          dealsByThreadId: { ...newDeals, ...current.dealsByThreadId },
        };
      });
    });

  const addDealToThread = (threadId: string, deal: InboxDeal) =>
    setState((current) =>
      current.status === 'loaded'
        ? {
            ...current,
            dealsByThreadId: {
              ...current.dealsByThreadId,
              [threadId]: [...(current.dealsByThreadId[threadId] ?? []), deal],
            },
          }
        : current,
    );

  const removeDealFromThread = (threadId: string, dealId: string) =>
    setState((current) =>
      current.status === 'loaded'
        ? {
            ...current,
            dealsByThreadId: {
              ...current.dealsByThreadId,
              [threadId]: (current.dealsByThreadId[threadId] ?? []).filter(
                (deal) => deal.id !== dealId,
              ),
            },
          }
        : current,
    );

  const run = (action: () => Promise<void>) => {
    dataVersionRef.current++;
    setIsBusy(true);
    action()
      .catch(() =>
        enqueueSnackbar({
          message: t('That did not work'),
          variant: 'error',
        }),
      )
      .finally(() => {
        dataVersionRef.current++;
        setIsBusy(false);
      });
  };

  const reply = (thread: InboxThread) =>
    run(async () => {
      const connectedAccountId = await fetchMyConnectedAccountId();

      if (!connectedAccountId) {
        await enqueueSnackbar({
          message: t('Connect a mailbox first'),
          variant: 'error',
        });

        return;
      }

      const lastMessage = thread.messages[thread.messages.length - 1];

      await openSidePanelPage({
        page: SidePanelPages.ComposeEmail,
        connectedAccountId,
        threadId: thread.id,
        defaultTo: thread.contact?.handle ?? undefined,
        defaultSubject: /^re:/i.test(thread.subject)
          ? thread.subject
          : `Re: ${thread.subject}`,
        defaultInReplyTo: lastMessage.headerMessageId || undefined,
      });
    });

  const openRecord = (objectNameSingular: string, objectRecordId: string) =>
    navigate(AppPath.RecordShowPage, { objectNameSingular, objectRecordId });

  const buttonStyle = {
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    cursor: isBusy ? 'default' : 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
    padding: '4px 10px',
  };
  const chipStyle = {
    ...buttonStyle,
    borderColor: palette.bar,
    color: palette.bar,
    padding: '2px 8px',
  };

  return (
    <div
      style={{
        boxSizing: 'border-box',
        color: palette.text,
        display: 'flex',
        fontFamily: 'Inter, sans-serif',
        fontSize: 13,
        gap: 12,
        height: '100%',
        padding: 12,
        width: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          flex: '0 0 40%',
          flexDirection: 'column',
          gap: 8,
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {INBOX_FOLDERS.map((candidate) => (
            <button
              key={candidate}
              type="button"
              onClick={() => setFolder(candidate)}
              style={{
                ...buttonStyle,
                fontWeight: candidate === folder ? 600 : 400,
                ...(candidate === folder
                  ? { borderColor: palette.bar, color: palette.bar }
                  : {}),
              }}
            >
              {folderLabels[candidate]}
            </button>
          ))}
          {labels.length > 0 && (
            <select
              value={labelFilter}
              onChange={(event) => setLabelFilter(event.target.value)}
              style={{ ...buttonStyle, padding: '4px 6px' }}
            >
              <option value={ALL_LABELS}>{t('All labels')}</option>
              {labels.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            disabled={isRefreshing}
            onClick={refresh}
            style={{ ...buttonStyle, marginLeft: 'auto' }}
          >
            {isRefreshing ? t('Loading') : t('Refresh')}
          </button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {FILTERS.map((candidate) => (
            <button
              key={candidate}
              type="button"
              onClick={() => setFilter(candidate)}
              style={{
                ...buttonStyle,
                ...(candidate === filter
                  ? {
                      background: palette.bar,
                      borderColor: palette.bar,
                      color: '#ffffff',
                    }
                  : {}),
              }}
            >
              {filterLabels[candidate]}
            </button>
          ))}
          {filter === 'noReply' && (
            <select
              value={noReplyRange}
              onChange={(event) =>
                setNoReplyRange(event.target.value as NoReplyRange)
              }
              style={{
                background: 'transparent',
                border: `1px solid ${palette.border}`,
                borderRadius: 4,
                color: palette.text,
                fontFamily: 'inherit',
                fontSize: 12,
                padding: '4px 6px',
              }}
            >
              {NO_REPLY_RANGES.map((range) => (
                <option key={range} value={range}>
                  {t('{range} days', { range })}
                </option>
              ))}
            </select>
          )}
          <input
            value={search}
            placeholder={t('Search')}
            onChange={(event) => setSearch(event.target.value)}
            style={{
              background: 'transparent',
              border: `1px solid ${palette.border}`,
              borderRadius: 4,
              color: palette.text,
              flex: 1,
              fontFamily: 'inherit',
              fontSize: 12,
              minWidth: 100,
              padding: '4px 8px',
            }}
          />
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {visibleThreads.length === 0 && (
            <span style={{ color: palette.textMuted }}>{t('No emails')}</span>
          )}
          {visibleThreads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => selectThread(thread)}
              style={{
                background:
                  thread.id === selectedThreadId
                    ? palette.track
                    : 'transparent',
                border: 'none',
                borderBottom: `1px solid ${palette.border}`,
                color: palette.text,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                fontFamily: 'inherit',
                fontSize: 13,
                gap: 2,
                padding: '8px 6px',
                textAlign: 'left',
                width: '100%',
              }}
            >
              <span style={{ display: 'flex', gap: 6 }}>
                <span
                  style={{
                    flex: 1,
                    fontWeight: isThreadUnread(
                      thread,
                      statesByThreadId[thread.id],
                    )
                      ? 600
                      : 400,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {thread.contact?.displayName || thread.contact?.handle || ''}
                </span>
                <span style={{ color: palette.textMuted }}>
                  {formatDate(thread.lastReceivedAt)}
                </span>
              </span>
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {thread.subject || t('No subject')}
                {thread.messages.length > 1
                  ? ` (${thread.messages.length})`
                  : ''}
              </span>
              <span
                style={{
                  color: palette.textMuted,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {thread.isLastIncoming ? '' : `${t('You')}: `}
                {thread.snippet}
              </span>
              {statesByThreadId[thread.id]?.label?.trim() && (
                <span style={{ color: palette.warning, fontSize: 12 }}>
                  {statesByThreadId[thread.id]?.label}
                </span>
              )}
              {(dealsByThreadId[thread.id] ?? []).length > 0 && (
                <span style={{ color: palette.bar }}>
                  {(dealsByThreadId[thread.id] ?? [])
                    .map((deal) => deal.name)
                    .join(', ')}
                </span>
              )}
            </button>
          ))}
          {state.endCursor !== null && (
            <button
              type="button"
              disabled={isBusy}
              style={{ ...buttonStyle, margin: '8px 0', width: '100%' }}
              onClick={loadOlderMessages}
            >
              {isBusy ? t('Loading') : t('Load older emails')}
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          borderLeft: `1px solid ${palette.border}`,
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          gap: 10,
          minWidth: 0,
          paddingLeft: 12,
        }}
      >
        {selectedThread === null ? (
          <span style={{ color: palette.textMuted }}>
            {t('Select an email')}
          </span>
        ) : (
          <>
            <span style={{ fontSize: 15, fontWeight: 600 }}>
              {selectedThread.subject || t('No subject')}
            </span>
            <div
              style={{
                alignItems: 'center',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
              }}
            >
              <button
                type="button"
                disabled={isBusy}
                style={buttonStyle}
                onClick={() => reply(selectedThread)}
              >
                {t('Reply')}
              </button>
              {selectedThread.contact?.personId ? (
                <button
                  type="button"
                  style={buttonStyle}
                  onClick={() =>
                    openRecord('person', selectedThread.contact?.personId ?? '')
                  }
                >
                  {t('Open person')}
                </button>
              ) : (
                selectedThread.contact && (
                  <button
                    type="button"
                    disabled={isBusy}
                    style={buttonStyle}
                    onClick={() =>
                      run(async () => {
                        const leadId = selectedThread.contact
                          ? await createLeadFromContact(selectedThread.contact)
                          : undefined;

                        if (leadId) {
                          await openRecord('lead', leadId);
                        }
                      })
                    }
                  >
                    {t('Create lead')}
                  </button>
                )
              )}
              <button
                type="button"
                disabled={isBusy}
                style={buttonStyle}
                onClick={() =>
                  run(async () => {
                    const deal = await createDealFromThread(selectedThread);

                    if (deal) {
                      addDealToThread(selectedThread.id, deal);
                    }
                  })
                }
              >
                {t('New deal from email')}
              </button>
              {memberId && (
                <button
                  type="button"
                  disabled={isBusy}
                  style={buttonStyle}
                  onClick={() =>
                    run(() =>
                      updateThreadState(
                        selectedThread,
                        statesByThreadId[selectedThread.id]?.isArchived
                          ? { isArchived: false }
                          : buildArchiveData(selectedThread),
                      ),
                    )
                  }
                >
                  {statesByThreadId[selectedThread.id]?.isArchived
                    ? t('Move to inbox')
                    : t('Archive')}
                </button>
              )}
              {memberId && (
                <>
                  <input
                    value={labelDraft}
                    list="sales-inbox-labels"
                    placeholder={t('Label')}
                    onChange={(event) => setLabelDraft(event.target.value)}
                    onBlur={() => {
                      if (
                        labelDraft.trim() !==
                        (statesByThreadId[selectedThread.id]?.label ?? '')
                      ) {
                        run(() =>
                          updateThreadState(selectedThread, {
                            label: labelDraft.trim() || null,
                          }),
                        );
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.currentTarget.blur();
                      }
                    }}
                    style={{ ...buttonStyle, cursor: 'text', width: 110 }}
                  />
                  <datalist id="sales-inbox-labels">
                    {labels.map((label) => (
                      <option key={label} value={label} />
                    ))}
                  </datalist>
                </>
              )}
            </div>
            <div
              style={{
                alignItems: 'center',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
              }}
            >
              <span style={{ color: palette.textMuted }}>{t('Deals')}:</span>
              {selectedDeals.length === 0 && (
                <span style={{ color: palette.warning }}>
                  {t('none linked')}
                </span>
              )}
              {selectedDeals.map((deal) => (
                <span key={deal.id} style={{ display: 'inline-flex' }}>
                  <button
                    type="button"
                    style={{
                      ...chipStyle,
                      borderBottomRightRadius: 0,
                      borderTopRightRadius: 0,
                    }}
                    onClick={() => openRecord('opportunity', deal.id)}
                  >
                    {deal.name}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    aria-label={t('Remove link to {name}', { name: deal.name })}
                    title={t('Remove link to {name}', { name: deal.name })}
                    style={{
                      ...chipStyle,
                      borderBottomLeftRadius: 0,
                      borderLeft: 'none',
                      borderTopLeftRadius: 0,
                      padding: '2px 6px',
                    }}
                    onClick={() =>
                      run(async () => {
                        await unlinkThreadFromDeal(selectedThread.id, deal.id);
                        removeDealFromThread(selectedThread.id, deal.id);
                      })
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
              {linkableDeals.length > 0 && (
                <select
                  value=""
                  disabled={isBusy}
                  onChange={(event) => {
                    const deal = linkableDeals.find(
                      (candidate) => candidate.id === event.target.value,
                    );

                    if (deal) {
                      run(async () => {
                        await linkThreadToDeal(selectedThread.id, deal.id);
                        addDealToThread(selectedThread.id, deal);
                      });
                    }
                  }}
                  style={{ ...buttonStyle, maxWidth: 220 }}
                >
                  <option value="">{t('Link to deal')}</option>
                  {linkableDeals.map((deal) => (
                    <option key={deal.id} value={deal.id}>
                      {deal.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div
              style={{
                display: 'flex',
                flex: 1,
                flexDirection: 'column',
                gap: 10,
                minHeight: 0,
                overflowY: 'auto',
              }}
            >
              {selectedThread.messages.map((message) => {
                const sender = message.participants.find(
                  (participant) => participant.role === 'FROM',
                );

                return (
                  <div
                    key={message.id}
                    style={{
                      border: `1px solid ${palette.border}`,
                      borderRadius: 4,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      padding: 8,
                    }}
                  >
                    <span style={{ color: palette.textMuted, display: 'flex' }}>
                      <span style={{ flex: 1 }}>
                        {sender?.displayName || sender?.handle || ''}
                      </span>
                      {formatDate(message.receivedAt)}
                    </span>
                    <span
                      style={{
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}
                    >
                      {message.text}
                    </span>
                    {attachments
                      .filter(
                        (attachment) =>
                          attachment.targetMessageId === message.id,
                      )
                      .map((attachment) => (
                        <a
                          key={`${attachment.id}-${attachment.url}`}
                          href={attachment.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            ...chipStyle,
                            alignSelf: 'flex-start',
                            textDecoration: 'none',
                          }}
                        >
                          {t('Attachment')}: {attachment.name}
                        </a>
                      ))}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const SALES_INBOX_FRONT_COMPONENT_ID =
  'a5f3d136-d5b6-41ac-98e0-bf43a3b8f3c1';

export default defineFrontComponent({
  universalIdentifier: SALES_INBOX_FRONT_COMPONENT_ID,
  name: 'Sales inbox',
  description:
    'Lists the latest email threads with their deals and lets a member reply, link a deal or create a deal or lead.',
  component: SalesInboxWidget,
});
