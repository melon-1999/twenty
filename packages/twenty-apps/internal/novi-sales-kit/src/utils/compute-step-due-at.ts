const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const computeStepDueAt = ({
  previousEmailOrEnrollmentAt,
  delayDays,
}: {
  previousEmailOrEnrollmentAt: string;
  delayDays: number | null | undefined;
}): Date =>
  new Date(
    new Date(previousEmailOrEnrollmentAt).getTime() +
      Math.max(delayDays ?? 0, 0) * DAY_IN_MS,
  );
