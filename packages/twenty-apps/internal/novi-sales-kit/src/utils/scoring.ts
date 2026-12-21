import { ACTIVITY_STATUS } from './activity-status';
import { DEAL_STATUS } from './opportunity-stages';

export const SCORE_RATING = {
  HOT: 'HOT',
  WARM: 'WARM',
  COLD: 'COLD',
} as const;

export const HOT_SCORE = 70;
export const WARM_SCORE = 40;

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

export const buildScoreRatingOptions = (ids: [string, string, string]) => [
  { id: ids[0], value: SCORE_RATING.HOT, label: 'Heiß', position: 0, color: 'red' as const },
  { id: ids[1], value: SCORE_RATING.WARM, label: 'Warm', position: 1, color: 'orange' as const },
  { id: ids[2], value: SCORE_RATING.COLD, label: 'Kalt', position: 2, color: 'blue' as const },
];

export const rateScore = (score: number): string =>
  score >= HOT_SCORE
    ? SCORE_RATING.HOT
    : score >= WARM_SCORE
      ? SCORE_RATING.WARM
      : SCORE_RATING.COLD;

const hasText = (value: string | null | undefined): boolean =>
  (value ?? '').trim().length > 0;

const isWithinDays = (
  value: string | null | undefined,
  days: number,
  now: Date,
): boolean =>
  Boolean(value) &&
  now.getTime() - new Date(value as string).getTime() <= days * DAY_IN_MILLISECONDS;

const clamp = (score: number): number => Math.max(0, Math.min(100, Math.round(score)));

export type LeadForScore = {
  email?: { primaryEmail?: string | null } | null;
  phone?: { primaryPhoneNumber?: string | null } | null;
  companyName?: string | null;
  source?: string | null;
  status?: string | null;
  message?: string | null;
  createdAt?: string | null;
};

const LEAD_SOURCE_POINTS: Record<string, number> = {
  REFERRAL: 25,
  WEBSITE: 20,
  EVENT: 15,
  COLD_OUTREACH: 5,
  OTHER: 5,
};

const LEAD_STATUS_POINTS: Record<string, number> = {
  CONTACTED: 10,
  QUALIFIED: 25,
};

// Points add up to 100; README "Scoring" lists the same table.
export const computeLeadScore = (lead: LeadForScore, now: Date): number => {
  if (lead.status === 'DISQUALIFIED') {
    return 0;
  }

  return clamp(
    (hasText(lead.email?.primaryEmail) ? 15 : 0) +
      (hasText(lead.phone?.primaryPhoneNumber) ? 10 : 0) +
      (hasText(lead.companyName) ? 10 : 0) +
      (LEAD_SOURCE_POINTS[lead.source ?? ''] ?? 0) +
      (LEAD_STATUS_POINTS[lead.status ?? ''] ?? 0) +
      (hasText(lead.message) ? 10 : 0) +
      (isWithinDays(lead.createdAt, 7, now) ? 5 : 0),
  );
};

export type DealForScore = {
  dealStatus?: string | null;
  amount?: { amountMicros?: number | string | null } | null;
  closeDate?: string | null;
  pointOfContactId?: string | null;
  companyId?: string | null;
  probability?: number | null;
  activityStatus?: string | null;
  stageChangedAt?: string | null;
};

const ACTIVITY_STATUS_POINTS: Record<string, number> = {
  [ACTIVITY_STATUS.PLANNED]: 20,
  [ACTIVITY_STATUS.OVERDUE]: 5,
};

export const computeDealScore = (deal: DealForScore, now: Date): number => {
  if (deal.dealStatus === DEAL_STATUS.WON) {
    return 100;
  }

  if (deal.dealStatus === DEAL_STATUS.LOST) {
    return 0;
  }

  const isCloseDateAhead =
    Boolean(deal.closeDate) &&
    new Date(deal.closeDate as string).getTime() >= now.getTime() - DAY_IN_MILLISECONDS;

  return clamp(
    (Number(deal.amount?.amountMicros ?? 0) > 0 ? 15 : 0) +
      (isCloseDateAhead ? 10 : 0) +
      (deal.pointOfContactId ? 10 : 0) +
      (deal.companyId ? 5 : 0) +
      Math.min(100, Math.max(0, deal.probability ?? 0)) * 0.3 +
      (ACTIVITY_STATUS_POINTS[deal.activityStatus ?? ''] ?? 0) +
      (isWithinDays(deal.stageChangedAt, 30, now) ? 10 : 0),
  );
};
