import { describe, expect, it } from 'vitest';
import { fetchSequenceSteps, findNextStep } from '../sequence-steps';
import {
  buildStep,
  createSequenceWorkspace,
} from './create-sequence-workspace';

const FIRST = buildStep('first', 1);
const SECOND = buildStep('second', 2);
const THIRD = buildStep('third', 3);
const AFTER_SECOND = { sentSteps: 2, lastStepId: 'second', lastStepOrder: 2 };

describe('findNextStep', () => {
  it('should start with the first step', () => {
    expect(findNextStep([FIRST, SECOND], { sentSteps: 0 })?.id).toBe('first');
  });

  it('should go by the count for enrollments without a recorded step', () => {
    expect(findNextStep([FIRST, SECOND, THIRD], { sentSteps: 2 })?.id).toBe(
      'third',
    );
  });

  it('should not repeat a step when one was added before it', () => {
    const steps = [
      FIRST,
      buildStep('added', 2),
      buildStep('second', 3),
      buildStep('third', 4),
    ];

    expect(findNextStep(steps, AFTER_SECOND)?.id).toBe('third');
  });

  it('should not skip a step when an earlier one was deleted', () => {
    expect(findNextStep([SECOND, THIRD], AFTER_SECOND)?.id).toBe('third');
  });

  it('should go on by order when the last step itself was deleted', () => {
    expect(findNextStep([FIRST, THIRD], AFTER_SECOND)?.id).toBe('third');
  });

  it('should not skip the steps the last one was moved behind', () => {
    const steps = [FIRST, THIRD, buildStep('second', 4)];

    expect(findNextStep(steps, AFTER_SECOND)?.id).toBe('third');
  });

  it('should find nothing when the last step only moved further back', () => {
    expect(
      findNextStep([FIRST, buildStep('second', 5)], AFTER_SECOND),
    ).toBeUndefined();
  });

  it('should find nothing after the last step', () => {
    expect(findNextStep([FIRST, SECOND], AFTER_SECOND)).toBeUndefined();
  });
});

describe('fetchSequenceSteps', () => {
  it('should sort by order and put steps without one last', async () => {
    const { client } = createSequenceWorkspace({
      sequenceSteps: [
        { ...THIRD, stepOrder: null },
        SECOND,
        FIRST,
        { ...FIRST, id: 'other', sequenceId: 'other-sequence' },
      ],
    });

    expect(
      (await fetchSequenceSteps(client, 'sequence')).map(({ id }) => id),
    ).toEqual(['first', 'second', 'third']);
  });
});
