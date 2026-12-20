import { DEAL_STATUS } from './opportunity-stages';

export const ACTIVITY_STATUS = {
  NONE: 'NONE',
  OVERDUE: 'OVERDUE',
  PLANNED: 'PLANNED',
} as const;

// Closed deals need no next activity, so they carry no status.
export const computeActivityStatus = (
  dealStatus: string | null | undefined,
  nextActivityAt: string | null | undefined,
  now: Date,
): string | null => {
  if (dealStatus === DEAL_STATUS.WON || dealStatus === DEAL_STATUS.LOST) {
    return null;
  }

  if (!nextActivityAt) {
    return ACTIVITY_STATUS.NONE;
  }

  return new Date(nextActivityAt).getTime() < now.getTime()
    ? ACTIVITY_STATUS.OVERDUE
    : ACTIVITY_STATUS.PLANNED;
};
