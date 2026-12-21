import { useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  closeSidePanel,
  enqueueSnackbar,
  useColorScheme,
  useRecordId,
  useSelectedObjectMetadata,
  useSelectedRecordIds,
  useTranslate,
  useUserId,
} from 'twenty-sdk/front-component';
import { TASK_OUTCOME_OPTIONS } from '../fields/task-outcome.field';
import { canLogCallOn, logCall } from './log-call-data';
import { useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type MemberNode = { id: string; userId?: string | null };

const MEMBER_ARGS = {};
const MEMBER_NODE = { id: true, userId: true };
const OUTCOMES_WITH_FOLLOW_UP = new Set(['NOT_REACHED', 'CALLBACK']);

const LogCall = () => {
  const { t } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const userId = useUserId();
  const objectMetadata = useSelectedObjectMetadata();
  const selectedRecordIds = useSelectedRecordIds();
  const pageRecordId = useRecordId();
  const recordId = selectedRecordIds[0] ?? pageRecordId;
  const membersState = useRecords<MemberNode>(
    'workspaceMembers',
    MEMBER_ARGS,
    MEMBER_NODE,
    1,
  );
  const [outcome, setOutcome] = useState('');
  const [note, setNote] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const objectNameSingular = objectMetadata?.nameSingular;
  const assigneeId =
    membersState.status === 'loaded'
      ? (membersState.records.find((member) => member.userId === userId)?.id ??
        null)
      : null;

  if (!recordId || !canLogCallOn(objectNameSingular)) {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 16 }}>
        {t('Open a person, company or deal to log a call')}
      </div>
    );
  }

  const fieldStyle = {
    boxSizing: 'border-box' as const,
    width: '100%',
    background: 'transparent',
    border: `1px solid ${palette.border}`,
    borderRadius: 4,
    color: palette.text,
    fontFamily: 'inherit',
    fontSize: 13,
    padding: '6px 8px',
  };
  const labelStyle = {
    display: 'block',
    color: palette.textMuted,
    fontSize: 12,
    margin: '14px 0 6px',
  };

  const handleSave = async () => {
    if (!objectNameSingular || outcome === '') {
      return;
    }

    setIsSaving(true);

    try {
      await logCall({
        objectNameSingular,
        recordId,
        assigneeId,
        title: t('Call'),
        outcome,
        note,
        ...(followUpDate
          ? { followUp: { title: t('Call back'), date: followUpDate } }
          : {}),
      });
      await enqueueSnackbar({ message: t('Call logged'), variant: 'success' });
      await closeSidePanel();
    } catch {
      setIsSaving(false);
      await enqueueSnackbar({
        message: t('The call could not be logged'),
        variant: 'error',
      });
    }
  };

  return (
    <div
      style={{
        color: palette.text,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        padding: 16,
      }}
    >
      <span style={{ ...labelStyle, marginTop: 0 }}>{t('Outcome')}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {TASK_OUTCOME_OPTIONS.map((option) => {
          const isSelected = option.value === outcome;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setOutcome(option.value)}
              style={{
                background: isSelected ? palette.bar : 'transparent',
                border: `1px solid ${isSelected ? palette.bar : palette.border}`,
                borderRadius: 4,
                color: isSelected ? '#ffffff' : palette.text,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 12,
                padding: '5px 10px',
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <label style={labelStyle}>{t('Note')}</label>
      <textarea
        value={note}
        rows={4}
        placeholder={t('What was discussed?')}
        onChange={(event) => setNote(event.target.value)}
        style={{ ...fieldStyle, resize: 'vertical' }}
      />
      <label style={labelStyle}>
        {OUTCOMES_WITH_FOLLOW_UP.has(outcome)
          ? t('Call back on')
          : t('Call back on (optional)')}
      </label>
      <input
        type="date"
        onChange={(event) => setFollowUpDate(event.target.value)}
        style={fieldStyle}
      />
      <button
        type="button"
        disabled={isSaving || outcome === ''}
        onClick={handleSave}
        style={{
          marginTop: 16,
          background: palette.bar,
          border: 0,
          borderRadius: 4,
          color: '#ffffff',
          cursor: isSaving || outcome === '' ? 'default' : 'pointer',
          fontFamily: 'inherit',
          fontSize: 13,
          opacity: isSaving || outcome === '' ? 0.6 : 1,
          padding: '8px 14px',
        }}
      >
        {t('Log call')}
      </button>
    </div>
  );
};

export const LOG_CALL_FRONT_COMPONENT_ID =
  'e20428e5-765f-44e7-a013-49dff6e68259';

export default defineFrontComponent({
  universalIdentifier: LOG_CALL_FRONT_COMPONENT_ID,
  name: 'log-call',
  description: 'Logs a call with its outcome and an optional call-back task',
  component: LogCall,
});
