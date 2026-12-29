import { PERSON_SALUTATION } from '../fields/salutation-on-person.field';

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
  salutation?: string | null;
  title?: string | null;
} | null;

const HOME_COUNTRIES = new Set(['deutschland', 'germany']);

const joinFilled = (parts: (string | null | undefined)[]): string =>
  parts
    .map((part) => part?.trim() ?? '')
    .filter((part) => part !== '')
    .join(' ');

export const buildContactName = (contact: QuoteContact | undefined): string =>
  joinFilled([contact?.name?.firstName, contact?.name?.lastName]);

// Teams without the title field used to type the title into the name.
const withTitle = (title: string | null | undefined, name: string): string =>
  name === '' || (title && ` ${name} `.includes(` ${title.trim()} `))
    ? name
    : joinFilled([title, name]);

export const buildQuoteRecipient = (
  company: QuoteCompany | undefined,
  contact: QuoteContact | undefined,
): string => {
  const contactName = buildContactName(contact);
  const titledContactName = withTitle(contact?.title, contactName);
  const companyName = company?.name?.trim() ?? '';
  const country = company?.address?.addressCountry?.trim() ?? '';

  return [
    companyName,
    [contactName, titledContactName].includes(companyName)
      ? ''
      : titledContactName,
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

const FORMAL_GREETINGS: Record<string, string> = {
  [PERSON_SALUTATION.MR]: 'Sehr geehrter Herr',
  [PERSON_SALUTATION.MRS]: 'Sehr geehrte Frau',
};

export const buildQuoteSalutation = (
  contact: QuoteContact | undefined,
): string => {
  const greeting = FORMAL_GREETINGS[contact?.salutation ?? ''];
  const lastName = contact?.name?.lastName?.trim() ?? '';

  if (greeting && lastName !== '') {
    return `${greeting} ${withTitle(contact?.title, lastName)},`;
  }

  const contactName = withTitle(contact?.title, buildContactName(contact));

  return contactName === ''
    ? 'Sehr geehrte Damen und Herren,'
    : `Guten Tag ${contactName},`;
};
