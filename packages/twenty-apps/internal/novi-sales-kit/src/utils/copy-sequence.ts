import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';

type SequenceToCopy = {
  name: string | null;
  description: string | null;
  isTemplate: boolean | null;
};

type StepToCopy = {
  name: string | null;
  stepOrder: number | null;
  delayDays: number | null;
  subject: string | null;
  body: string | null;
  stepType: string | null;
  replyInThread: boolean | null;
  activityType: string | null;
};

const TEMPLATE_PREFIX = /^vorlage:\s*/i;

export const buildCopyName = (sequence: SequenceToCopy): string => {
  const name = sequence.name?.trim() || 'Sequenz';

  return sequence.isTemplate === true
    ? name.replace(TEMPLATE_PREFIX, '')
    : `${name} (Kopie)`;
};

// The copy starts inactive so nobody is emailed before the texts are checked.
export const copySequence = async (
  client: RecordClient,
  sequenceId: string,
): Promise<string | undefined> => {
  const result = await client.query({
    sequence: {
      __args: { filter: { id: { eq: sequenceId } } },
      name: true,
      description: true,
      isTemplate: true,
    },
  });
  const sequence = result.sequence as SequenceToCopy | null | undefined;

  if (!sequence) {
    return undefined;
  }

  const steps = await fetchAllPages<StepToCopy>(
    client,
    'sequenceSteps',
    { sequenceId: { eq: sequenceId } },
    {
      name: true,
      stepOrder: true,
      delayDays: true,
      subject: true,
      body: true,
      stepType: true,
      replyInThread: true,
      activityType: true,
    },
    { throwOnTruncate: true },
  );
  const created = await client.mutation({
    createSequence: {
      __args: {
        data: {
          name: buildCopyName(sequence),
          description: sequence.description,
          isActive: false,
          isTemplate: false,
        },
      },
      id: true,
    },
  });
  const copyId = (created.createSequence as { id?: string } | undefined)?.id;

  if (!copyId) {
    return undefined;
  }

  for (const step of steps) {
    await client.mutation({
      createSequenceStep: {
        __args: { data: { ...step, sequenceId: copyId } },
        id: true,
      },
    });
  }

  return copyId;
};
