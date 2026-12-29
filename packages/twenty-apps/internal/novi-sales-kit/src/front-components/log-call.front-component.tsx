import { useEffect, useState } from 'react';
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
import { createRecordClient } from '../utils/record-client';
import { fetchRecords, useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type MemberNode = { id: string; userId?: string | null };

const MEMBER_ARGS = {};
const MEMBER_NODE = { id: true, userId: true };
const OUTCOMES_WITH_FOLLOW_UP = new Set(['NOT_REACHED', 'CALLBACK']);

type PersonNode = {
  id: string;
  name?: { firstName?: string | null; lastName?: string | null } | null;
  phones?: {
    primaryPhoneNumber?: string | null;
    primaryPhoneCallingCode?: string | null;
  } | null;
};

type CallTarget = { id: string; name: string; number: string; href: string };

const PERSON_NODE = {
  id: true,
  name: { firstName: true, lastName: true },
  phones: { primaryPhoneNumber: true, primaryPhoneCallingCode: true },
};
const MAX_CALL_TARGETS = 5;
// Italian numbers keep their leading zero when dialled with a country code.
const CALLING_CODE_WITH_LEADING_ZERO = '+39';

const toDialNumber = (number: string, callingCode: string): string => {
  const compact = number.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');

  if (compact === '' || compact.startsWith('+') || callingCode === '') {
    return compact;
  }

  if (compact.startsWith('00')) {
    return `+${compact.slice(2)}`;
  }

  return `${callingCode}${
    callingCode === CALLING_CODE_WITH_LEADING_ZERO
      ? compact
      : compact.replace(/^0/, '')
  }`;
};

const toCallTarget = (person: PersonNode): CallTarget[] => {
  const number = person.phones?.primaryPhoneNumber?.trim() ?? '';
  const callingCode = person.phones?.primaryPhoneCallingCode?.trim() ?? '';
  const dialNumber = toDialNumber(number, callingCode);

  return dialNumber === ''
    ? []
    : [
        {
          id: person.id,
          name: [person.name?.firstName, person.name?.lastName]
            .filter((part) => part)
            .join(' '),
          number:
            number.startsWith('+') || number.startsWith('00')
              ? number
              : `${callingCode} ${number}`.trim(),
          href: `tel:${dialNumber}`,
        },
      ];
};

// Companies have no phone number of their own, so their people are offered.
const fetchCompanyCallTargets = async (
  companyId: string,
): Promise<CallTarget[]> =>
  (
    await fetchRecords<PersonNode>(
      'people',
      { filter: { companyId: { eq: companyId } } },
      PERSON_NODE,
      1,
    )
  )
    .flatMap(toCallTarget)
    .slice(0, MAX_CALL_TARGETS);

const fetchCallTargets = async (
  objectNameSingular: string,
  recordId: string,
): Promise<CallTarget[]> => {
  const recordArgs = { filter: { id: { eq: recordId } } };

  if (objectNameSingular === 'company') {
    return fetchCompanyCallTargets(recordId);
  }

  if (objectNameSingular === 'person') {
    const { person } = await createRecordClient().query({
      person: { __args: recordArgs, ...PERSON_NODE },
    });

    return person ? toCallTarget(person as PersonNode) : [];
  }

  const { opportunity } = await createRecordClient().query({
    opportunity: {
      __args: recordArgs,
      companyId: true,
      pointOfContact: PERSON_NODE,
    },
  });
  const deal = opportunity as
    | { companyId?: string | null; pointOfContact?: PersonNode | null }
    | null
    | undefined;
  const contactTargets = deal?.pointOfContact
    ? toCallTarget(deal.pointOfContact)
    : [];

  return contactTargets.length === 0 && deal?.companyId
    ? fetchCompanyCallTargets(deal.companyId)
    : contactTargets;
};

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
  const [callTargets, setCallTargets] = useState<CallTarget[]>([]);

  const objectNameSingular = objectMetadata?.nameSingular;

  useEffect(() => {
    let isCancelled = false;

    setCallTargets([]);

    if (recordId && objectNameSingular && canLogCallOn(objectNameSingular)) {
      // The call can be logged without the number, so a failure stays silent.
      fetchCallTargets(objectNameSingular, recordId)
        .then((targets) => {
          if (!isCancelled) {
            setCallTargets(targets);
          }
        })
        .catch(() => undefined);
    }

    return () => {
      isCancelled = true;
    };
  }, [objectNameSingular, recordId]);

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
      {callTargets.map((target) => (
        <div
          key={target.id}
          style={{
            alignItems: 'center',
            display: 'flex',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <a
            href={target.href}
            style={{
              background: palette.barDone,
              borderRadius: 4,
              color: '#ffffff',
              flexShrink: 0,
              padding: '6px 12px',
              textDecoration: 'none',
            }}
          >
            {t('Call now')}
          </a>
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {[target.name, target.number].filter((part) => part).join(', ')}
          </span>
        </div>
      ))}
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
