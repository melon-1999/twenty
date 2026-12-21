export type EnrollmentCandidate = {
  id: string;
  name?: { firstName?: string | null; lastName?: string | null } | null;
  emails?: { primaryEmail?: string | null } | null;
  sequenceOptOut?: boolean | null;
};

export type EnrollmentPlan = {
  toEnroll: EnrollmentCandidate[];
  alreadyEnrolled: number;
  withoutEmail: number;
  optedOut: number;
};

export const RUNNING_ENROLLMENT_STATUSES = ['ACTIVE', 'PAUSED'];

export const planSequenceEnrollments = (
  candidates: EnrollmentCandidate[],
  runningPersonIds: Set<string>,
): EnrollmentPlan => {
  const plan: EnrollmentPlan = {
    toEnroll: [],
    alreadyEnrolled: 0,
    withoutEmail: 0,
    optedOut: 0,
  };
  const seenPersonIds = new Set<string>();

  for (const candidate of candidates) {
    if (seenPersonIds.has(candidate.id)) {
      continue;
    }

    seenPersonIds.add(candidate.id);

    if (candidate.sequenceOptOut) {
      plan.optedOut++;
    } else if (runningPersonIds.has(candidate.id)) {
      plan.alreadyEnrolled++;
    } else if (!candidate.emails?.primaryEmail?.trim()) {
      plan.withoutEmail++;
    } else {
      plan.toEnroll.push(candidate);
    }
  }

  return plan;
};
