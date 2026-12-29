export type QuoteSnapshot = {
  deletedAt?: string | null;
  name?: string | null;
  opportunityId?: string | null;
  quoteDate?: string | null;
  validUntil?: string | null;
  recipient?: string | null;
  salutation?: string | null;
  introText?: string | null;
  deliveryTime?: string | null;
  closingText?: string | null;
  deliveryAddress?: string | null;
  templateId?: string | null;
  status?: string | null;
  printRequestedAt?: string | null;
};

const PRINTED_FIELDS = [
  'name',
  'opportunityId',
  'quoteDate',
  'validUntil',
  'recipient',
  'salutation',
  'introText',
  'deliveryTime',
  'closingText',
  'deliveryAddress',
  'templateId',
] as const;

// Naming a quote for the first time is the print's own update, so it must not
// print again. Any later change of the name is a new number typed by hand.
export const hasQuoteInputChanged = (
  before: QuoteSnapshot | undefined,
  after: QuoteSnapshot,
): boolean => {
  if (before === undefined) {
    return true;
  }

  if (!before.name && after.name) {
    return false;
  }

  return PRINTED_FIELDS.some(
    (field) => (before[field] ?? '') !== (after[field] ?? ''),
  );
};

export const isReprintRequested = (
  before: QuoteSnapshot | undefined,
  after: QuoteSnapshot,
): boolean =>
  !!after.printRequestedAt &&
  after.printRequestedAt !== before?.printRequestedAt;
