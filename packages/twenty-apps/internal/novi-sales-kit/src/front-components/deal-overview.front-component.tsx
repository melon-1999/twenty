import { useEffect, useState } from 'react';
import {
  defineFrontComponent,
  PageLayoutType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import {
  AppPath,
  navigate,
  useColorScheme,
  useRecordId,
  useTranslate,
} from 'twenty-sdk/front-component';
import {
  ACTIVITY_TYPE_OPTIONS,
  DEFAULT_ACTIVITY_TYPE,
} from '../fields/task-activity-type.field';
import { LOST_REASON_OPTIONS } from '../fields/opportunity-lost-reason.field';
import { TASK_OUTCOME_OPTIONS } from '../fields/task-outcome.field';
import {
  DEFAULT_TASK_PRIORITY,
  TASK_PRIORITY_OPTIONS,
} from '../fields/task-priority.field';
import { FUNNEL_STAGES, type FunnelStage } from '../utils/compute-funnel';
import { isSameMoney } from '../utils/is-same-money';
import { createMetadataClient } from '../utils/metadata-client';
import { type Money, toMicros } from '../utils/money';
import { fetchAllPages, type TaskTargetNode } from '../utils/next-activity';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { createRecordClient } from '../utils/record-client';
import {
  findUnknownRuleFields,
  loadStageRequirementContext,
} from '../utils/stage-requirements';
import {
  addDealTask,
  completeTask,
  type DealOverview,
  fetchDealOverview,
  markDealLost,
  markDealWon,
  moveDealToStage,
  reopenDeal,
} from './deal-overview-data';
import { getWidgetPalette } from './widget-palette';

export const DEAL_OVERVIEW_FRONT_COMPONENT_ID =
  'c50f6e12-8a9a-41ef-afc3-1a5b4c52abf3';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

type OpenTask = {
  id: string;
  title: string | null;
  dueAt: string | null;
  activityType: string | null;
  missingFields: string | null;
};

const MONEY_SELECTION = { amountMicros: true, currencyCode: true };

const fetchHasAmountMismatch = async (
  opportunityId: string,
): Promise<boolean> => {
  const result = await createRecordClient().query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      amount: MONEY_SELECTION,
      lineItemsTotal: MONEY_SELECTION,
    },
  });
  const { amount, lineItemsTotal } = (result.opportunity ?? {}) as {
    amount?: Money | null;
    lineItemsTotal?: Money | null;
  };

  return (
    toMicros(amount) !== null &&
    toMicros(lineItemsTotal) !== null &&
    !isSameMoney(amount, lineItemsTotal)
  );
};

const fetchUnknownRuleFields = async ({
  dealStatus,
  stage,
}: DealOverview): Promise<string[]> =>
  dealStatus === DEAL_STATUS.OPEN
    ? findUnknownRuleFields(
        await loadStageRequirementContext(
          createRecordClient(),
          createMetadataClient(),
        ),
        stage,
      )
    : [];

const toDueTime = ({ dueAt }: OpenTask): number =>
  dueAt ? new Date(dueAt).getTime() : Number.MAX_SAFE_INTEGER;

const fetchOpenTasks = async (opportunityId: string): Promise<OpenTask[]> => {
  const taskTargets = await fetchAllPages<TaskTargetNode>(
    createRecordClient(),
    'taskTargets',
    { targetOpportunityId: { eq: opportunityId } },
    {
      task: {
        id: true,
        title: true,
        status: true,
        dueAt: true,
        activityType: true,
        missingFields: true,
      },
    },
  );

  return taskTargets
    .flatMap(({ task }) =>
      task?.id && task.status !== 'DONE'
        ? [
            {
              id: task.id,
              title: task.title ?? null,
              dueAt: task.dueAt ?? null,
              activityType: task.activityType ?? null,
              missingFields: task.missingFields || null,
            },
          ]
        : [],
    )
    .sort((left, right) => toDueTime(left) - toDueTime(right));
};

const loadDeal = async (opportunityId: string): Promise<LoadState> => {
  const [deal, hasAmountMismatch] = await Promise.all([
    fetchDealOverview(opportunityId),
    fetchHasAmountMismatch(opportunityId),
  ]);

  if (!deal) {
    return { status: 'error' };
  }

  const [unknownRuleFields, openTasks] = await Promise.all([
    fetchUnknownRuleFields(deal),
    deal.dealStatus === DEAL_STATUS.WON ? fetchOpenTasks(opportunityId) : [],
  ]);

  return {
    status: 'loaded',
    deal,
    hasAmountMismatch,
    unknownRuleFields,
    openTasks,
  };
};

const getActivityTypeLabel = (
  activityType: string | null,
): string | undefined =>
  ACTIVITY_TYPE_OPTIONS.find((option) => option.value === activityType)?.label;

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'loaded';
      deal: DealOverview;
      hasAmountMismatch: boolean;
      unknownRuleFields: string[];
      openTasks: OpenTask[];
    };

const DealOverviewWidget = () => {
  const { t, locale } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const recordId = useRecordId();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [isPickingLostReason, setIsPickingLostReason] = useState(false);
  const [outcomeTaskId, setOutcomeTaskId] = useState<string | null>(null);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  // A controlled date input loses typed digits in the widget frame, so the
  // field stays uncontrolled and a new key clears it.
  const [taskFormKey, setTaskFormKey] = useState(0);
  const [taskActivityType, setTaskActivityType] = useState<string>(
    DEFAULT_ACTIVITY_TYPE,
  );
  const [taskPriority, setTaskPriority] = useState<string>(
    DEFAULT_TASK_PRIORITY,
  );

  useEffect(() => {
    if (!recordId) {
      return;
    }

    let isCancelled = false;

    loadDeal(recordId)
      .then((loadedState) => {
        if (!isCancelled) {
          setState(loadedState);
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
  }, [recordId, reloadCount]);

  if (state.status !== 'loaded') {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 12 }}>
        {state.status === 'loading'
          ? t('Loading')
          : t('Could not load the deal')}
      </div>
    );
  }

  const { deal, hasAmountMismatch, unknownRuleFields, openTasks } = state;
  const stageLabels: Record<FunnelStage, string> = {
    NEW: t('New'),
    SCREENING: t('Screening'),
    MEETING: t('Meeting'),
    PROPOSAL: t('Proposal'),
    CUSTOMER: t('Customer'),
  };
  const stages =
    deal.pipelineStages?.map((stage) => ({
      value: stage.value,
      label: stage.name,
    })) ??
    FUNNEL_STAGES.map((stage) => ({ value: stage, label: stageLabels[stage] }));
  const stageIndex = stages.findIndex((stage) => stage.value === deal.stage);
  const isLost = deal.dealStatus === DEAL_STATUS.LOST;
  const isWon = deal.dealStatus === DEAL_STATUS.WON;
  const daysInStage = deal.stageChangedAt
    ? Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(deal.stageChangedAt).getTime()) /
            DAY_IN_MILLISECONDS,
        ),
      )
    : null;
  const isActivityOverdue =
    deal.nextActivityAt !== null &&
    new Date(deal.nextActivityAt).getTime() < Date.now();

  const nextTaskId = deal.nextActivityTaskId;
  const nextActivityTypeLabel = getActivityTypeLabel(deal.nextActivityType);

  const run = (action: () => Promise<void>) => {
    setIsBusy(true);
    setMissingFields([]);
    action()
      .catch(() => undefined)
      .finally(() => {
        setIsBusy(false);
        setIsPickingLostReason(false);
        setOutcomeTaskId(null);
        setReloadCount((count) => count + 1);
      });
  };

  const runStageChange = (action: () => Promise<string[]>) =>
    run(async () => setMissingFields(await action()));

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
  const inputStyle = {
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    fontFamily: 'inherit',
    fontSize: 12,
    padding: '4px 8px',
  };

  const toggleOutcomePicker = (taskId: string) =>
    setOutcomeTaskId(outcomeTaskId === taskId ? null : taskId);

  const renderOutcomePicker = (taskId: string) =>
    outcomeTaskId === taskId && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ color: palette.textMuted }}>
          {t('What came out of it?')}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {TASK_OUTCOME_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={isBusy}
              style={buttonStyle}
              onClick={() => run(() => completeTask(taskId, option.value))}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            disabled={isBusy}
            style={{ ...buttonStyle, color: palette.textMuted }}
            onClick={() => run(() => completeTask(taskId, null))}
          >
            {t('Without outcome')}
          </button>
        </div>
      </div>
    );

  return (
    <div
      style={{
        boxSizing: 'border-box',
        color: palette.text,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
        fontSize: 13,
        gap: 12,
        padding: 12,
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', gap: 3 }}>
        {stages.map((stage, index) => (
          <button
            key={stage.value}
            type="button"
            disabled={isBusy || isLost}
            title={stage.label}
            onClick={() =>
              runStageChange(() => moveDealToStage(deal, stage.value))
            }
            style={{
              background:
                index > stageIndex
                  ? palette.track
                  : isLost
                    ? palette.danger
                    : isWon
                      ? palette.barDone
                      : palette.bar,
              border: 'none',
              borderRadius: 3,
              color: index > stageIndex ? palette.textMuted : '#ffffff',
              cursor: isBusy || isLost ? 'default' : 'pointer',
              flex: 1,
              fontFamily: 'inherit',
              fontSize: 11,
              overflow: 'hidden',
              padding: '5px 2px',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {stage.label}
          </button>
        ))}
      </div>

      {deal.pinnedNotes.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {deal.pinnedNotes.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() =>
                navigate(AppPath.RecordShowPage, {
                  objectNameSingular: 'note',
                  objectRecordId: note.id,
                })
              }
              style={{
                background: 'transparent',
                border: `1px solid ${palette.warning}`,
                borderRadius: 4,
                color: palette.text,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 12,
                padding: '6px 8px',
                textAlign: 'left',
              }}
            >
              <span style={{ color: palette.warning, fontWeight: 600 }}>
                {`${t('Pinned')}: ${note.title || t('Note')}`}
              </span>
              {note.snippet !== '' && (
                <span
                  style={{
                    color: palette.textMuted,
                    display: 'block',
                    marginTop: 2,
                  }}
                >
                  {note.snippet}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {deal.followerNames.length > 0 && (
        <div style={{ color: palette.textMuted, fontSize: 12 }}>
          {`${t('Followers')}: ${deal.followerNames.join(', ')}`}
        </div>
      )}

      {deal.emptyImportantFields.length > 0 && (
        <div style={{ color: palette.warning, fontSize: 12 }}>
          {`${t('Important fields still empty')}: ${deal.emptyImportantFields.join(', ')}`}
        </div>
      )}

      {unknownRuleFields.length > 0 && (
        <div style={{ color: palette.warning, fontSize: 12 }}>
          {`${t('Unknown fields in the stage rules')}: ${unknownRuleFields.join(', ')}`}
        </div>
      )}

      {hasAmountMismatch && (
        <div style={{ color: palette.warning, fontSize: 12 }}>
          {t('Deal amount differs from line items total')}
        </div>
      )}

      {missingFields.length > 0 && (
        <div style={{ color: palette.danger, fontSize: 12 }}>
          {`${t('Fill in these fields first')}: ${missingFields.join(', ')}`}
        </div>
      )}

      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span style={{ color: palette.textMuted, flex: 1 }}>
          {isLost
            ? t('Lost')
            : isWon
              ? t('Won')
              : daysInStage === null
                ? t('Open')
                : `${daysInStage} ${t('days in this stage')}`}
        </span>
        {isLost || isWon ? (
          <button
            type="button"
            disabled={isBusy}
            style={buttonStyle}
            onClick={() => run(() => reopenDeal(deal))}
          >
            {t('Reopen')}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={isBusy}
              style={{
                ...buttonStyle,
                borderColor: palette.barDone,
                color: palette.barDone,
              }}
              onClick={() => runStageChange(() => markDealWon(deal))}
            >
              {t('Won')}
            </button>
            <button
              type="button"
              disabled={isBusy}
              style={{
                ...buttonStyle,
                borderColor: palette.danger,
                color: palette.danger,
              }}
              onClick={() => setIsPickingLostReason(!isPickingLostReason)}
            >
              {t('Lost')}
            </button>
          </>
        )}
      </div>

      {isPickingLostReason && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ color: palette.textMuted }}>
            {t('Why was the deal lost?')}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {LOST_REASON_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                disabled={isBusy}
                style={buttonStyle}
                onClick={() => run(() => markDealLost(deal, option.value))}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!isLost && !isWon && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
            <span
              style={{
                color:
                  deal.nextActivityAt === null
                    ? palette.warning
                    : isActivityOverdue
                      ? palette.danger
                      : palette.text,
                flex: 1,
              }}
            >
              {deal.nextActivityAt === null
                ? t('No activity planned')
                : `${isActivityOverdue ? t('Activity overdue since') : t('Next activity')}: ${
                    nextActivityTypeLabel ? `${nextActivityTypeLabel}, ` : ''
                  }${new Date(deal.nextActivityAt).toLocaleDateString(locale)}${
                    deal.nextActivityTitle ? ` (${deal.nextActivityTitle})` : ''
                  }`}
            </span>
            {nextTaskId !== null && (
              <button
                type="button"
                disabled={isBusy}
                style={buttonStyle}
                onClick={() => toggleOutcomePicker(nextTaskId)}
              >
                {t('Done')}
              </button>
            )}
          </div>
          {deal.nextActivityMissingFields !== null && (
            <span style={{ color: palette.warning }}>
              {deal.nextActivityMissingFields}
            </span>
          )}
          {nextTaskId !== null && renderOutcomePicker(nextTaskId)}
        </div>
      )}

      {isWon && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontWeight: 600 }}>{t('After-sale tasks')}</span>
          {openTasks.length === 0 && (
            <span style={{ color: palette.textMuted }}>
              {t('No open tasks')}
            </span>
          )}
          {openTasks.map((task) => (
            <div
              key={task.id}
              style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
            >
              <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
                <span
                  style={{
                    color:
                      task.dueAt !== null &&
                      new Date(task.dueAt).getTime() < Date.now()
                        ? palette.danger
                        : palette.text,
                    flex: 1,
                  }}
                >
                  {[
                    task.dueAt
                      ? new Date(task.dueAt).toLocaleDateString(locale)
                      : undefined,
                    getActivityTypeLabel(task.activityType),
                    task.title?.trim() || t('Untitled'),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </span>
                <button
                  type="button"
                  disabled={isBusy}
                  style={buttonStyle}
                  onClick={() => toggleOutcomePicker(task.id)}
                >
                  {t('Done')}
                </button>
              </div>
              {task.missingFields !== null && (
                <span style={{ color: palette.warning }}>
                  {task.missingFields}
                </span>
              )}
              {renderOutcomePicker(task.id)}
            </div>
          ))}
        </div>
      )}

      {!isLost && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <select
            value={taskActivityType}
            disabled={isBusy}
            onChange={(event) => setTaskActivityType(event.target.value)}
            style={inputStyle}
          >
            {ACTIVITY_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={taskPriority}
            disabled={isBusy}
            aria-label={t('Priority')}
            onChange={(event) => setTaskPriority(event.target.value)}
            style={inputStyle}
          >
            {TASK_PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <input
            value={taskTitle}
            placeholder={t('Next step')}
            disabled={isBusy}
            onChange={(event) => setTaskTitle(event.target.value)}
            style={{ ...inputStyle, flex: 1, minWidth: 120 }}
          />
          <input
            key={taskFormKey}
            type="date"
            disabled={isBusy}
            onChange={(event) => setTaskDueDate(event.target.value)}
            style={inputStyle}
          />
          <button
            type="button"
            disabled={isBusy || taskTitle.trim() === '' || taskDueDate === ''}
            style={buttonStyle}
            onClick={() =>
              run(async () => {
                await addDealTask(
                  deal,
                  taskTitle.trim(),
                  taskDueDate,
                  taskActivityType,
                  taskPriority,
                );
                setTaskTitle('');
                setTaskPriority(DEFAULT_TASK_PRIORITY);
                setTaskDueDate('');
                setTaskFormKey((key) => key + 1);
              })
            }
          >
            {t('Add activity')}
          </button>
        </div>
      )}
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: DEAL_OVERVIEW_FRONT_COMPONENT_ID,
  name: 'deal-overview',
  description:
    'Stage bar, won and lost buttons and the next activity of a deal.',
  component: DealOverviewWidget,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [
      STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
    ],
  },
});
