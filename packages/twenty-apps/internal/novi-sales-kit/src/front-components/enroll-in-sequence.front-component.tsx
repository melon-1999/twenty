import { useState } from 'react';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  enqueueSnackbar,
  useColorScheme,
  useSelectedRecordIds,
  useSelectedRecordsFilter,
  useTranslate,
  useUserId,
} from 'twenty-sdk/front-component';
import {
  type EnrollmentCandidate,
  type EnrollmentPlan,
  planSequenceEnrollments,
  RUNNING_ENROLLMENT_STATUSES,
} from '../utils/plan-sequence-enrollments';
import { createRecordClient } from '../utils/record-client';
import { fetchRecords, useRecords } from './use-records';
import { getWidgetPalette } from './widget-palette';

type SequenceNode = { id: string; name?: string | null };
type MemberNode = {
  id: string;
  userId?: string | null;
  name?: { firstName?: string | null; lastName?: string | null } | null;
};
type EnrollmentNode = { personId?: string | null };

const SEQUENCE_ARGS = {
  filter: { isActive: { eq: true }, isTemplate: { eq: false } },
  orderBy: [{ name: 'AscNullsLast' }],
};
const SEQUENCE_NODE = { id: true, name: true };
const MEMBER_ARGS = {};
const MEMBER_NODE = {
  id: true,
  userId: true,
  name: { firstName: true, lastName: true },
};
const PERSON_NODE = {
  id: true,
  name: { firstName: true, lastName: true },
  emails: { primaryEmail: true },
  sequenceOptOut: true,
};
const MAX_PERSON_PAGES = 5;
const MAX_ENROLLMENT_PAGES = 25;
const CREATE_BATCH_SIZE = 50;

const joinName = (
  name: { firstName?: string | null; lastName?: string | null } | null | undefined,
): string => [name?.firstName, name?.lastName].filter(Boolean).join(' ');

const enroll = async ({
  personFilter,
  sequence,
  senderId,
}: {
  personFilter: Record<string, unknown>;
  sequence: SequenceNode;
  senderId: string;
}): Promise<EnrollmentPlan> => {
  const candidates = await fetchRecords<EnrollmentCandidate>(
    'people',
    { filter: personFilter },
    PERSON_NODE,
    MAX_PERSON_PAGES,
  );
  const running = await fetchRecords<EnrollmentNode>(
    'sequenceEnrollments',
    {
      filter: {
        and: [
          { sequenceId: { eq: sequence.id } },
          { status: { in: RUNNING_ENROLLMENT_STATUSES } },
        ],
      },
    },
    { personId: true },
    MAX_ENROLLMENT_PAGES,
  );
  const plan = planSequenceEnrollments(
    candidates,
    new Set(running.flatMap((node) => (node.personId ? [node.personId] : []))),
  );
  const client = createRecordClient();

  for (let start = 0; start < plan.toEnroll.length; start += CREATE_BATCH_SIZE) {
    await client.mutation({
      createSequenceEnrollments: {
        __args: {
          data: plan.toEnroll
            .slice(start, start + CREATE_BATCH_SIZE)
            .map((person) => ({
              name: [sequence.name, joinName(person.name)]
                .filter(Boolean)
                .join(': '),
              personId: person.id,
              sequenceId: sequence.id,
              senderId,
              status: 'ACTIVE',
            })),
        },
        id: true,
      },
    });
  }

  return plan;
};

const EnrollInSequence = () => {
  const { t } = useTranslate();
  const palette = getWidgetPalette(useColorScheme());
  const userId = useUserId();
  const selectedIds = useSelectedRecordIds();
  const selectedFilter = useSelectedRecordsFilter();
  const sequencesState = useRecords<SequenceNode>(
    'sequences',
    SEQUENCE_ARGS,
    SEQUENCE_NODE,
    1,
  );
  const membersState = useRecords<MemberNode>(
    'workspaceMembers',
    MEMBER_ARGS,
    MEMBER_NODE,
    1,
  );
  const [sequenceId, setSequenceId] = useState('');
  const [senderId, setSenderId] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<EnrollmentPlan | null>(null);

  const sequences =
    sequencesState.status === 'loaded' ? sequencesState.records : [];
  const members = membersState.status === 'loaded' ? membersState.records : [];
  const effectiveSequenceId = sequenceId || sequences[0]?.id || '';
  const effectiveSenderId =
    senderId ||
    members.find((member) => member.userId === userId)?.id ||
    members[0]?.id ||
    '';
  const personFilter =
    selectedIds.length > 0
      ? { id: { in: selectedIds } }
      : (selectedFilter ?? null);

  const selectStyle = {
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
    margin: '12px 0 4px',
  };

  const handleEnroll = async () => {
    const sequence = sequences.find((item) => item.id === effectiveSequenceId);

    if (!sequence || !effectiveSenderId || !personFilter) {
      return;
    }

    setIsRunning(true);

    try {
      const plan = await enroll({
        personFilter,
        sequence,
        senderId: effectiveSenderId,
      });

      setResult(plan);
      await enqueueSnackbar({
        message: t('Enrolled: {count}', { count: plan.toEnroll.length }),
        variant: 'success',
      });
    } catch {
      await enqueueSnackbar({
        message: t('The people could not be enrolled'),
        variant: 'error',
      });
    } finally {
      setIsRunning(false);
    }
  };

  if (sequencesState.status === 'error' || membersState.status === 'error') {
    return (
      <div style={{ color: palette.danger, fontSize: 13, padding: 16 }}>
        {t('Could not load the sequences')}
      </div>
    );
  }

  if (sequencesState.status === 'loaded' && sequences.length === 0) {
    return (
      <div style={{ color: palette.textMuted, fontSize: 13, padding: 16 }}>
        {t('Create an active sequence with steps first')}
      </div>
    );
  }

  return (
    <div
      style={{
        color: palette.text,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        padding: 16,
      }}
    >
      <div>
        {selectedIds.length > 0
          ? t('Selected people: {count}', { count: selectedIds.length })
          : t('All people in the current view, up to 1000')}
      </div>
      <label style={labelStyle}>{t('Sequence')}</label>
      <select
        value={effectiveSequenceId}
        style={selectStyle}
        onChange={(event) => setSequenceId(event.target.value)}
      >
        {sequences.map((sequence) => (
          <option key={sequence.id} value={sequence.id}>
            {sequence.name ?? sequence.id}
          </option>
        ))}
      </select>
      <label style={labelStyle}>{t('Send from the mailbox of')}</label>
      <select
        value={effectiveSenderId}
        style={selectStyle}
        onChange={(event) => setSenderId(event.target.value)}
      >
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {joinName(member.name) || member.id}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={isRunning || !personFilter || !effectiveSequenceId}
        onClick={handleEnroll}
        style={{
          marginTop: 16,
          background: palette.bar,
          border: 0,
          borderRadius: 4,
          color: '#ffffff',
          cursor: isRunning ? 'default' : 'pointer',
          fontFamily: 'inherit',
          fontSize: 13,
          opacity: isRunning ? 0.6 : 1,
          padding: '8px 14px',
        }}
      >
        {isRunning ? t('Enrolling...') : t('Enroll')}
      </button>
      {result && (
        <div style={{ marginTop: 16, lineHeight: 1.6 }}>
          <div>{t('Enrolled: {count}', { count: result.toEnroll.length })}</div>
          {result.alreadyEnrolled > 0 && (
            <div style={{ color: palette.textMuted }}>
              {t('Already in this sequence: {count}', {
                count: result.alreadyEnrolled,
              })}
            </div>
          )}
          {result.withoutEmail > 0 && (
            <div style={{ color: palette.warning }}>
              {t('Without email address: {count}', {
                count: result.withoutEmail,
              })}
            </div>
          )}
          {result.optedOut > 0 && (
            <div style={{ color: palette.warning }}>
              {t('Unsubscribed from sequence emails: {count}', {
                count: result.optedOut,
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ENROLL_IN_SEQUENCE_FRONT_COMPONENT_ID =
  'f1861e2f-0af2-443c-a5c6-48e961ba80e9';

export default defineFrontComponent({
  universalIdentifier: ENROLL_IN_SEQUENCE_FRONT_COMPONENT_ID,
  name: 'enroll-in-sequence',
  description: 'Enrolls the selected people in a sequence',
  component: EnrollInSequence,
});
