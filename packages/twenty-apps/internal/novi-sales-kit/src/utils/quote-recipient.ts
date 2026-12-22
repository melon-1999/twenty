type QuoteAddress = {
  addressStreet1?: string | null;
  addressStreet2?: string | null;
  addressPostcode?: string | null;
  addressCity?: string | null;
  addressCountry?: string | null;
};

export type QuoteCompany = {
  name?: string | null;
  address?: QuoteAddress | null;
} | null;

export type QuoteContact = {
  name?: { firstName?: string | null; lastName?: string | null } | null;
} | null;

const HOME_COUNTRIES = new Set(['deutschland', 'germany']);

const joinFilled = (parts: (string | null | undefined)[]): string =>
  parts
    .map((part) => part?.trim() ?? '')
    .filter((part) => part !== '')
    .join(' ');

export const buildContactName = (
  contact: QuoteContact | undefined,
): string => joinFilled([contact?.name?.firstName, contact?.name?.lastName]);

export const buildQuoteRecipient = (
  company: QuoteCompany | undefined,
  contact: QuoteContact | undefined,
): string => {
  const contactName = buildContactName(contact);
  const companyName = company?.name?.trim() ?? '';
  const country = company?.address?.addressCountry?.trim() ?? '';

  return [
    companyName,
    contactName === companyName ? '' : contactName,
    company?.address?.addressStreet1?.trim() ?? '',
    company?.address?.addressStreet2?.trim() ?? '',
    joinFilled([
      company?.address?.addressPostcode,
      company?.address?.addressCity,
    ]),
    HOME_COUNTRIES.has(country.toLowerCase()) ? '' : country,
  ]
    .filter((line) => line !== '')
    .join('\n');
};

// The CRM does not store a form of address, so the greeting stays neutral.
export const buildQuoteSalutation = (
  contact: QuoteContact | undefined,
): string => {
  const contactName = buildContactName(contact);

  return contactName === ''
    ? 'Sehr geehrte Damen und Herren,'
    : `Guten Tag ${contactName},`;
};
