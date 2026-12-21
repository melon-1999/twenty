import { type EmailFooterLink } from './build-email-document';
import { isUuid } from './is-uuid';

export const SEQUENCE_UNSUBSCRIBE_PATH = '/unsubscribe';

export const isUnsubscribeToken = isUuid;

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
