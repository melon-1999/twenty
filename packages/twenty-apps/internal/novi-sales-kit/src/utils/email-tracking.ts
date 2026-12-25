/// <reference lib="es2022.object" />
import {
  EMAIL_TRACKING,
  type EmailTrackingLevel,
} from '../fields/person-email-tracking.field';
import { type EmailFooterLink } from './build-email-document';

export const EMAIL_TRACKING_DEFAULT_VARIABLE = 'EMAIL_TRACKING_DEFAULT';

export const TRACKING_OPEN_PATH = '/track/open';
export const TRACKING_CLICK_PATH = '/track/click';
export const TRACKING_PREFERENCES_PATH = '/track/preferences';

const LEVEL_RANK: Record<EmailTrackingLevel, number> = {
  NONE: 0,
  CLICKS: 1,
  ALL: 2,
};

const URL_PATTERN = /https?:\/\/[^\s<>"]+/g;
const TRAILING_PUNCTUATION = /[.,;:!?)\]]+$/;

// 1x1 transparent GIF made only of bytes below 0x80, so it survives the
// string body of a route response unchanged.
const PIXEL_BYTES = [
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00,
  0x2c, 0x00, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44,
  0x01, 0x00, 0x3b,
];

export const TRACKING_PIXEL = String.fromCharCode(...PIXEL_BYTES);

export const isEmailTrackingLevel = (
  value: unknown,
): value is EmailTrackingLevel =>
  typeof value === 'string' && Object.hasOwn(LEVEL_RANK, value);

// Without a recorded choice the app setting applies, and NONE when that is
// unset too, because tracking needs consent.
export const resolveTrackingLevel = (
  personLevel: string | null | undefined,
  defaultLevel: string | undefined,
): EmailTrackingLevel => {
  if (isEmailTrackingLevel(personLevel)) {
    return personLevel;
  }

  return isEmailTrackingLevel(defaultLevel)
    ? defaultLevel
    : EMAIL_TRACKING.NONE;
};

export const lowerTrackingLevel = (
  first: EmailTrackingLevel,
  second: EmailTrackingLevel,
): EmailTrackingLevel =>
  LEVEL_RANK[first] <= LEVEL_RANK[second] ? first : second;

export const isTrackingLevelAtMost = (
  level: EmailTrackingLevel,
  limit: EmailTrackingLevel,
): boolean => LEVEL_RANK[level] <= LEVEL_RANK[limit];

export const tracksOpens = (level: EmailTrackingLevel): boolean =>
  level === EMAIL_TRACKING.ALL;

export const tracksClicks = (level: EmailTrackingLevel): boolean =>
  level !== EMAIL_TRACKING.NONE;

export type TextPart = { text: string; href?: string };

export const splitTextLinks = (line: string): TextPart[] => {
  const parts: TextPart[] = [];
  let lastIndex = 0;

  for (const match of line.matchAll(URL_PATTERN)) {
    const url = match[0].replace(TRAILING_PUNCTUATION, '');
    const start = match.index ?? 0;

    if (start > lastIndex) {
      parts.push({ text: line.slice(lastIndex, start) });
    }

    parts.push({ text: url, href: url });
    lastIndex = start + url.length;
  }

  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex) });
  }

  return parts;
};

export const collectTextLinks = (text: string): string[] => [
  ...new Set(
    text
      .split(/\r?\n/)
      .flatMap(splitTextLinks)
      .flatMap((part) => (part.href ? [part.href] : [])),
  ),
];

const trackingUrl = (
  serverUrl: string,
  path: string,
  params: Record<string, string>,
): string =>
  `${serverUrl.replace(/\/+$/, '')}/s${path}?${new URLSearchParams(params).toString()}`;

export const buildOpenPixelUrl = (serverUrl: string, sendId: string) =>
  trackingUrl(serverUrl, TRACKING_OPEN_PATH, { s: sendId });

export const buildClickUrl = (
  serverUrl: string,
  sendId: string,
  linkIndex: number,
) =>
  trackingUrl(serverUrl, TRACKING_CLICK_PATH, {
    s: sendId,
    l: String(linkIndex),
  });

export const buildTrackingFooter = (
  serverUrl: string,
  sendId: string,
  level: EmailTrackingLevel,
): EmailFooterLink => ({
  text: tracksOpens(level)
    ? 'Diese E-Mail misst Öffnungen und Klicks.'
    : 'Diese E-Mail misst Klicks auf Links.',
  linkText: 'Einstellungen ändern',
  href: trackingUrl(serverUrl, TRACKING_PREFERENCES_PATH, { s: sendId }),
});

export const parseTrackedLinks = (
  value: string | null | undefined,
): string[] => {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]');

    return Array.isArray(parsed)
      ? parsed.filter((link): link is string => typeof link === 'string')
      : [];
  } catch {
    return [];
  }
};

export const isSafeRedirectUrl = (value: string): boolean => {
  try {
    const url = new URL(value);

    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};
