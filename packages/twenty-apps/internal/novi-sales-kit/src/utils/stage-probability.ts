// Covers the stages Twenty ships. An instance with its own stages keeps
// whatever probability its users type in.
export const DEFAULT_PROBABILITY_BY_STAGE: Record<string, number> = {
  NEW: 10,
  SCREENING: 25,
  MEETING: 50,
  PROPOSAL: 75,
  CUSTOMER: 100,
};
