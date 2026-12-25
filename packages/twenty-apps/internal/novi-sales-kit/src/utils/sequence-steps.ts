import { fetchAllPages } from './next-activity';
import { type RecordClient } from './record-client';

export type SequenceStep = {
  id: string;
  stepOrder?: number | null;
  stepType?: string | null;
  replyInThread?: boolean | null;
  activityType?: string | null;
  delayDays?: number | null;
  subject?: string | null;
  body?: string | null;
};

export type SequenceProgress = {
  sentSteps?: number | null;
  lastStepId?: string | null;
  lastStepOrder?: number | null;
};

const getOrder = (stepOrder: number | null | undefined): number =>
  stepOrder ?? Number.POSITIVE_INFINITY;

const compareSteps = (left: SequenceStep, right: SequenceStep): number => {
  const leftOrder = getOrder(left.stepOrder);
  const rightOrder = getOrder(right.stepOrder);

  if (leftOrder !== rightOrder) {
    return leftOrder < rightOrder ? -1 : 1;
  }

  return left.id < right.id ? -1 : 1;
};

export const fetchSequenceSteps = async (
  client: RecordClient,
  sequenceId: string,
): Promise<SequenceStep[]> => {
  const steps = await fetchAllPages<SequenceStep>(
    client,
    'sequenceSteps',
    { sequenceId: { eq: sequenceId } },
    {
      id: true,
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

  return steps.sort(compareSteps);
};

// The last step is found again by its id, so steps added or removed before it
// change nothing. Its recorded order counts once the step was deleted or moved
// back, so that the steps it jumped over are not left out.
export const findNextStep = (
  sortedSteps: SequenceStep[],
  { sentSteps, lastStepId, lastStepOrder }: SequenceProgress,
): SequenceStep | undefined => {
  // Enrollments from before the last step was recorded only have the count.
  if (!lastStepId) {
    return sortedSteps[sentSteps ?? 0];
  }

  const lastIndex = sortedSteps.findIndex((step) => step.id === lastStepId);
  const isAfterLastOrder = (step: SequenceStep) =>
    getOrder(step.stepOrder) > getOrder(lastStepOrder);

  return lastIndex === -1 || isAfterLastOrder(sortedSteps[lastIndex])
    ? sortedSteps.find(
        (step) => step.id !== lastStepId && isAfterLastOrder(step),
      )
    : sortedSteps[lastIndex + 1];
};
