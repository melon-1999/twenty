export const WON_STAGE = 'CUSTOMER';

export const DEAL_STATUS = {
  OPEN: 'OPEN',
  WON: 'WON',
  LOST: 'LOST',
} as const;

// Keyed by the label Twenty ships, so a label an instance has already
// renamed is left alone.
export const GERMAN_STAGE_LABEL_BY_DEFAULT_LABEL: Record<string, string> = {
  New: 'Neu',
  Screening: 'Qualifizierung',
  Meeting: 'Termin',
  Proposal: 'Angebot',
  Customer: 'Gewonnen',
};
