import { type EmailFooterLink } from './build-email-document';

export const SEQUENCE_UNSUBSCRIBE_PATH = '/unsubscribe';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUnsubscribeToken = (token: string): boolean =>
  UUID_PATTERN.test(token);

// The enrollment id is the token: random, and it only allows this one opt-out.
export const buildUnsubscribeUrl = (
  serverUrl: string,
  enrollmentId: string,
): string =>
  `${serverUrl.replace(/\/+$/, '')}/s${SEQUENCE_UNSUBSCRIBE_PATH}?t=${encodeURIComponent(enrollmentId)}`;

export const buildUnsubscribeFooter = (
  serverUrl: string | undefined,
  enrollmentId: string,
): EmailFooterLink | undefined =>
  serverUrl
    ? {
        text: 'Sie möchten keine weiteren E-Mails dieser Art erhalten?',
        linkText: 'Hier abmelden',
        href: buildUnsubscribeUrl(serverUrl, enrollmentId),
      }
    : undefined;
