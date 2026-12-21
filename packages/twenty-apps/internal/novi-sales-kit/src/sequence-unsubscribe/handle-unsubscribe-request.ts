import { type RoutePayload } from 'twenty-sdk/define';
import { type Response } from 'twenty-sdk/logic-function';
import { getBookingLocale } from '../booking/booking-texts';
import {
  htmlResponse,
  readFormFields,
} from '../booking/handle-booking-request';
import { escapeHtml, renderDocument } from '../booking/render-booking-page';
import { createRecordClient, type RecordClient } from '../utils/record-client';
import { isUnsubscribeToken } from '../utils/sequence-unsubscribe';

const MAX_ENROLLMENTS_PER_PERSON = 200;

const TEXTS = {
  de: {
    title: 'E-Mails abbestellen',
    question:
      'Möchten Sie keine weiteren E-Mails dieser Art von uns erhalten?',
    submit: 'Abmelden',
    doneTitle: 'Abgemeldet',
    doneText:
      'Sie erhalten keine weiteren E-Mails dieser Art. Persönliche Antworten auf Ihre Nachrichten sind davon nicht betroffen.',
    invalidTitle: 'Link ungültig',
    invalidText: 'Dieser Abmeldelink ist nicht gültig.',
  },
  en: {
    title: 'Unsubscribe',
    question: 'Do you want to stop receiving emails like this from us?',
    submit: 'Unsubscribe',
    doneTitle: 'Unsubscribed',
    doneText:
      'You will not receive further emails like this. Personal replies to your messages are not affected.',
    invalidTitle: 'Invalid link',
    invalidText: 'This unsubscribe link is not valid.',
  },
} as const;

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const findPersonId = async (
  client: RecordClient,
  enrollmentId: string,
): Promise<string | undefined> => {
  const result = await client.query({
    sequenceEnrollments: {
      __args: { filter: { id: { eq: enrollmentId } }, first: 1 },
      edges: { node: { id: true, personId: true } },
    },
  });
  const enrollments = result.sequenceEnrollments as Connection<{
    personId?: string | null;
  }>;

  return enrollments?.edges?.[0]?.node.personId ?? undefined;
};

const unsubscribePerson = async (
  client: RecordClient,
  personId: string,
): Promise<void> => {
  await client.mutation({
    updatePerson: {
      __args: { id: personId, data: { sequenceOptOut: true } },
      id: true,
    },
  });

  const result = await client.query({
    sequenceEnrollments: {
      __args: {
        filter: {
          and: [
            { personId: { eq: personId } },
            { status: { in: ['ACTIVE', 'PAUSED'] } },
          ],
        },
        first: MAX_ENROLLMENTS_PER_PERSON,
      },
      edges: { node: { id: true } },
    },
  });
  const enrollments = result.sequenceEnrollments as Connection<{ id: string }>;

  for (const { node } of enrollments?.edges ?? []) {
    await client.mutation({
      updateSequenceEnrollment: {
        __args: {
          id: node.id,
          data: { status: 'UNSUBSCRIBED', nextSendAt: null },
        },
        id: true,
      },
    });
  }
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

// Mail scanners open links, so the GET only asks and the POST unsubscribes.
export const handleUnsubscribeView = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const texts = TEXTS[locale];
  const token = event.queryStringParameters?.t ?? '';

  if (!isUnsubscribeToken(token)) {
    return renderMessage(locale, texts.invalidTitle, texts.invalidText, 404);
  }

  return htmlResponse(
    renderDocument(
      texts.title,
      locale,
      `<h1>${escapeHtml(texts.title)}</h1><p>${escapeHtml(texts.question)}</p><form method="post"><input type="hidden" name="t" value="${escapeHtml(token)}"><button type="submit">${escapeHtml(texts.submit)}</button></form>`,
    ),
  );
};

export const handleUnsubscribeSubmit = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const texts = TEXTS[locale];
  const token =
    readFormFields(event).t ?? event.queryStringParameters?.t ?? '';

  if (!isUnsubscribeToken(token)) {
    return renderMessage(locale, texts.invalidTitle, texts.invalidText, 404);
  }

  const client = createRecordClient();
  const personId = await findPersonId(client, token);

  if (!personId) {
    return renderMessage(locale, texts.invalidTitle, texts.invalidText, 404);
  }

  await unsubscribePerson(client, personId);

  return renderMessage(locale, texts.doneTitle, texts.doneText);
};
