import { type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';
import { getBookingLocale } from '../booking/booking-texts';
import {
  htmlResponse,
  readFormFields,
} from '../booking/handle-booking-request';
import { escapeHtml, renderDocument } from '../booking/render-booking-page';
import {
  EMAIL_TRACKING,
  type EmailTrackingLevel,
} from '../fields/person-email-tracking.field';
import {
  EMAIL_TRACKING_DEFAULT_VARIABLE,
  isEmailTrackingLevel,
  isSafeRedirectUrl,
  lowerTrackingLevel,
  parseTrackedLinks,
  resolveTrackingLevel,
  TRACKING_PIXEL,
  tracksClicks,
  tracksOpens,
} from '../utils/email-tracking';
import { isUuid } from '../utils/is-uuid';
import { createRecordClient, type RecordClient } from '../utils/record-client';

type TrackedSend = {
  id: string;
  tracking?: string | null;
  trackedLinks?: string | null;
  openedAt?: string | null;
  openCount?: number | null;
  clickedAt?: string | null;
  clickCount?: number | null;
  enrollment?: {
    person?: { id: string; emailTracking?: string | null } | null;
  } | null;
};

const TEXTS = {
  de: {
    title: 'Tracking-Einstellungen',
    intro:
      'Wir können messen, ob unsere E-Mails geöffnet und Links darin angeklickt werden. Bitte wählen Sie, was wir bei Ihnen messen dürfen.',
    options: {
      ALL: 'Öffnungen und Klicks messen',
      CLICKS: 'Nur Klicks auf Links messen',
      NONE: 'Nichts messen',
    },
    submit: 'Speichern',
    savedTitle: 'Gespeichert',
    savedText:
      'Ihre Auswahl gilt ab sofort, auch für bereits erhaltene E-Mails.',
    invalidTitle: 'Link ungültig',
    invalidText: 'Dieser Link ist nicht gültig.',
  },
  en: {
    title: 'Tracking settings',
    intro:
      'We can measure whether our emails are opened and links in them are clicked. Please choose what we may measure for you.',
    options: {
      ALL: 'Measure opens and clicks',
      CLICKS: 'Measure link clicks only',
      NONE: 'Measure nothing',
    },
    submit: 'Save',
    savedTitle: 'Saved',
    savedText:
      'Your choice applies right away, also to emails you already received.',
    invalidTitle: 'Invalid link',
    invalidText: 'This link is not valid.',
  },
} as const;

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const findSend = async (
  client: RecordClient,
  sendId: string,
): Promise<TrackedSend | undefined> => {
  if (!isUuid(sendId)) {
    return undefined;
  }

  // The server rejects some well-formed ids (for example the nil UUID), and a
  // tracking link from a mail must never answer with an error.
  const result = await client
    .query({
      sequenceSends: {
        __args: { filter: { id: { eq: sendId } }, first: 1 },
        edges: {
          node: {
            id: true,
            tracking: true,
            trackedLinks: true,
            openedAt: true,
            openCount: true,
            clickedAt: true,
            clickCount: true,
            enrollment: { person: { id: true, emailTracking: true } },
          },
        },
      },
    })
    .catch(() => undefined);

  return (result?.sequenceSends as Connection<TrackedSend>)?.edges?.[0]?.node;
};

// A withdrawn consent also stops counting for emails sent before.
const currentTrackingLevel = (send: TrackedSend): EmailTrackingLevel => {
  const sentLevel = isEmailTrackingLevel(send.tracking)
    ? send.tracking
    : EMAIL_TRACKING.NONE;

  return lowerTrackingLevel(
    sentLevel,
    resolveTrackingLevel(
      send.enrollment?.person?.emailTracking,
      process.env[EMAIL_TRACKING_DEFAULT_VARIABLE],
    ),
  );
};

const updateSend = async (
  client: RecordClient,
  sendId: string,
  data: Record<string, unknown>,
): Promise<void> => {
  await client.mutation({
    updateSequenceSend: { __args: { id: sendId, data }, id: true },
  });
};

const pixelResponse = (): Response =>
  new Response(TRACKING_PIXEL, {
    headers: {
      'Content-Type': 'image/gif',
      'Cache-Control': 'no-store, max-age=0',
    },
  });

export const handleTrackingOpen = async (
  event: RoutePayload,
): Promise<Response> => {
  const client = createRecordClient();
  const send = await findSend(client, event.queryStringParameters?.s ?? '');

  if (send && tracksOpens(currentTrackingLevel(send))) {
    await updateSend(client, send.id, {
      openCount: (send.openCount ?? 0) + 1,
      ...(send.openedAt ? {} : { openedAt: new Date().toISOString() }),
    }).catch(() => undefined);
  }

  return pixelResponse();
};

const renderMessage = (
  locale: 'de' | 'en',
  title: string,
  text: string,
  status = 200,
): Response =>
  htmlResponse(
    renderDocument(
      title,
      locale,
      `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p>`,
    ),
    status,
  );

export const handleTrackingClick = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const client = createRecordClient();
  const send = await findSend(client, event.queryStringParameters?.s ?? '');
  const linkIndex = Number.parseInt(event.queryStringParameters?.l ?? '', 10);
  const target = send
    ? parseTrackedLinks(send.trackedLinks)[linkIndex]
    : undefined;

  // Only links stored with the send are followed, so this is no open redirect.
  if (!send || !target || !isSafeRedirectUrl(target)) {
    return renderMessage(
      locale,
      TEXTS[locale].invalidTitle,
      TEXTS[locale].invalidText,
      404,
    );
  }

  const level = currentTrackingLevel(send);

  if (tracksClicks(level)) {
    const now = new Date().toISOString();

    await updateSend(client, send.id, {
      clickCount: (send.clickCount ?? 0) + 1,
      ...(send.clickedAt ? {} : { clickedAt: now }),
      ...(tracksOpens(level) && !send.openedAt
        ? { openedAt: now, openCount: (send.openCount ?? 0) + 1 }
        : {}),
    });
  }

  const scriptUrl = JSON.stringify(target).replace(/</g, '\\u003c');

  return htmlResponse(
    renderDocument(
      target,
      locale,
      `<meta http-equiv="refresh" content="0;url=${escapeHtml(target)}"><script>window.location.replace(${scriptUrl});</script><p><a href="${escapeHtml(target)}">${escapeHtml(target)}</a></p>`,
    ),
  );
};

const renderPreferences = (
  locale: 'de' | 'en',
  sendId: string,
  current: EmailTrackingLevel,
): Response => {
  const texts = TEXTS[locale];
  const options = (Object.keys(texts.options) as EmailTrackingLevel[])
    .map(
      (level) =>
        `<label class="consent"><input type="radio" name="level" value="${level}"${level === current ? ' checked' : ''}><span>${escapeHtml(texts.options[level])}</span></label>`,
    )
    .join('');

  return htmlResponse(
    renderDocument(
      texts.title,
      locale,
      `<h1>${escapeHtml(texts.title)}</h1><p>${escapeHtml(texts.intro)}</p><form method="post"><input type="hidden" name="s" value="${escapeHtml(sendId)}">${options}<button type="submit">${escapeHtml(texts.submit)}</button></form>`,
    ),
  );
};

export const handleTrackingPreferencesView = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const send = await findSend(
    createRecordClient(),
    event.queryStringParameters?.s ?? '',
  );

  if (!send?.enrollment?.person) {
    return renderMessage(
      locale,
      TEXTS[locale].invalidTitle,
      TEXTS[locale].invalidText,
      404,
    );
  }

  return renderPreferences(
    locale,
    send.id,
    resolveTrackingLevel(
      send.enrollment.person.emailTracking,
      process.env[EMAIL_TRACKING_DEFAULT_VARIABLE],
    ),
  );
};

export const handleTrackingPreferencesSubmit = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const fields = readFormFields(event);
  const client = createRecordClient();
  const send = await findSend(client, fields.s ?? '');
  const person = send?.enrollment?.person;

  if (!person || !isEmailTrackingLevel(fields.level)) {
    return renderMessage(
      locale,
      TEXTS[locale].invalidTitle,
      TEXTS[locale].invalidText,
      404,
    );
  }

  await client.mutation({
    updatePerson: {
      __args: { id: person.id, data: { emailTracking: fields.level } },
      id: true,
    },
  });

  return renderMessage(
    locale,
    TEXTS[locale].savedTitle,
    TEXTS[locale].savedText,
  );
};
