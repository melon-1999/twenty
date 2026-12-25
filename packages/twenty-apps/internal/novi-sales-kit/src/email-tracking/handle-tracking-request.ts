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
  isTrackingLevelAtMost,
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
      'Wir können messen, ob unsere E-Mails geöffnet und Links darin angeklickt werden. Hier können Sie einschränken, was wir bei Ihnen messen. Möchten Sie wieder mehr erlauben, antworten Sie bitte auf unsere E-Mail.',
    options: {
      ALL: 'Öffnungen und Klicks messen',
      CLICKS: 'Nur Klicks auf Links messen',
      NONE: 'Nichts messen',
    },
    submit: 'Speichern',
    savedTitle: 'Gespeichert',
    savedText:
      'Ihre Auswahl gilt ab sofort, auch für bereits erhaltene E-Mails.',
    conflictTitle: 'Nicht gespeichert',
    conflictText:
      'Ihre Auswahl konnte nicht gespeichert werden. Bitte versuchen Sie es noch einmal.',
    refusedTitle: 'Nicht geändert',
    refusedText:
      'Über diesen Link lässt sich das Tracking nur einschränken. Möchten Sie wieder mehr erlauben, antworten Sie bitte auf unsere E-Mail.',
    invalidTitle: 'Link ungültig',
    invalidText: 'Dieser Link ist nicht gültig.',
  },
  en: {
    title: 'Tracking settings',
    intro:
      'We can measure whether our emails are opened and links in them are clicked. Here you can restrict what we measure for you. To allow more again, please reply to our email.',
    options: {
      ALL: 'Measure opens and clicks',
      CLICKS: 'Measure link clicks only',
      NONE: 'Measure nothing',
    },
    submit: 'Save',
    savedTitle: 'Saved',
    savedText:
      'Your choice applies right away, also to emails you already received.',
    conflictTitle: 'Not saved',
    conflictText: 'Your choice could not be saved. Please try again.',
    refusedTitle: 'Not changed',
    refusedText:
      'This link can only restrict tracking. To allow more again, please reply to our email.',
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
    }).catch(() => undefined);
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
    .filter((level) => isTrackingLevelAtMost(level, current))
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

const MAX_SAVE_ATTEMPTS = 3;

// The filter is part of the write, so a choice made since the person was read
// wins and is checked again.
const updateTrackingIfUnchanged = async (
  client: RecordClient,
  person: { id: string; emailTracking?: string | null },
  level: EmailTrackingLevel,
): Promise<boolean> => {
  const result = await client.mutation({
    updatePeople: {
      __args: {
        filter: {
          and: [
            { id: { eq: person.id } },
            {
              emailTracking: person.emailTracking
                ? { eq: person.emailTracking }
                : { is: 'NULL' },
            },
          ],
        },
        data: { emailTracking: level },
      },
      id: true,
    },
  });

  return (
    ((result.updatePeople as { id: string }[] | undefined) ?? []).length > 0
  );
};

export const handleTrackingPreferencesSubmit = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const fields = readFormFields(event);
  const client = createRecordClient();

  for (let attempt = 0; attempt < MAX_SAVE_ATTEMPTS; attempt++) {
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

    const current = resolveTrackingLevel(
      person.emailTracking,
      process.env[EMAIL_TRACKING_DEFAULT_VARIABLE],
    );

    // The link travels with every forwarded email, so it must not give consent
    // in the name of the person it was sent to.
    if (!isTrackingLevelAtMost(fields.level, current)) {
      return renderMessage(
        locale,
        TEXTS[locale].refusedTitle,
        TEXTS[locale].refusedText,
        403,
      );
    }

    if (
      fields.level === current ||
      (await updateTrackingIfUnchanged(client, person, fields.level))
    ) {
      return renderMessage(
        locale,
        TEXTS[locale].savedTitle,
        TEXTS[locale].savedText,
      );
    }
  }

  return renderMessage(
    locale,
    TEXTS[locale].conflictTitle,
    TEXTS[locale].conflictText,
    409,
  );
};
