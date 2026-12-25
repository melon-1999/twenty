import { type RoutePayload } from 'twenty-sdk/define';
import { Response } from 'twenty-sdk/logic-function';
import { createRecordClient } from '../utils/record-client';
import { fetchBookingPage } from './booking-data';
import {
  buildSenderKey,
  getSenderAddress,
  isBookingLimitReached,
} from './check-booking-limits';
import { getBookingLocale, getBookingTexts } from './booking-texts';
import { createBooking } from './create-booking';
import { loadFreeSlots } from './load-free-slots';
import {
  formatSlot,
  renderBookingPage,
  renderConfirmationPage,
  renderMessagePage,
} from './render-booking-page';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const htmlResponse = (html: string, status = 200): Response =>
  new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

export const readFormFields = (event: RoutePayload): Record<string, string> => {
  const fields: Record<string, string> = {};

  if (event.body && typeof event.body === 'object') {
    for (const [key, value] of Object.entries(event.body)) {
      if (typeof value === 'string') {
        fields[key] = value;
      }
    }
  }

  // A browser form arrives urlencoded, which may reach the function unparsed.
  if (Object.keys(fields).length === 0 && event.rawBody) {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.rawBody, 'base64').toString('utf-8')
      : event.rawBody;

    for (const [key, value] of new URLSearchParams(rawBody)) {
      fields[key] = value;
    }
  }

  return fields;
};

export const handleBookingPageView = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const texts = getBookingTexts(locale);
  const client = createRecordClient();
  const bookingPage = await fetchBookingPage(
    client,
    event.queryStringParameters?.page ?? '',
  );

  if (!bookingPage) {
    return htmlResponse(renderMessagePage(locale, texts.notFound, ''), 404);
  }

  const { settings, slots } = await loadFreeSlots(client, bookingPage, new Date());

  return htmlResponse(
    renderBookingPage({ bookingPage, settings, slots, locale }),
  );
};

export const handleBookingSubmit = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const texts = getBookingTexts(locale);
  const fields = readFormFields(event);
  const client = createRecordClient();
  const bookingPage = await fetchBookingPage(
    client,
    fields.page ?? event.queryStringParameters?.page ?? '',
  );

  if (!bookingPage) {
    return htmlResponse(renderMessagePage(locale, texts.notFound, ''), 404);
  }

  const { settings, slots } = await loadFreeSlots(client, bookingPage, new Date());
  const guestName = (fields.guestName ?? '').trim().slice(0, 120);
  const guestEmail = (fields.guestEmail ?? '').trim().toLowerCase().slice(0, 200);
  const startsAt = new Date(fields.startsAt ?? '');
  const rerender = (
    errorMessage: string,
    status: number,
    offeredSlots: Date[] = slots,
  ) =>
    htmlResponse(
      renderBookingPage({
        bookingPage,
        settings,
        slots: offeredSlots,
        locale,
        errorMessage,
      }),
      status,
    );

  if (
    guestName.length === 0 ||
    !EMAIL_PATTERN.test(guestEmail) ||
    Number.isNaN(startsAt.getTime())
  ) {
    return rerender(texts.invalid, 400);
  }

  // Only times the page itself offers can be booked, which also rejects a
  // time someone else took in the meantime.
  if (!slots.some((slot) => slot.getTime() === startsAt.getTime())) {
    return rerender(texts.taken, 409);
  }

  let cancelUrl: string | undefined;

  // Bots fill the hidden field; they get the confirmation but no booking.
  if ((fields.website ?? '').length === 0) {
    const senderKey = buildSenderKey(
      getSenderAddress(event.headers['x-forwarded-for']),
      bookingPage.id,
    );

    if (
      await isBookingLimitReached({
        client,
        bookingPageId: bookingPage.id,
        guestEmail,
        senderKey,
        now: new Date(),
      })
    ) {
      return rerender(texts.tooMany, 429);
    }

    const booking = await createBooking({
      client,
      bookingPage,
      settings,
      request: {
        startsAt,
        guestName,
        guestEmail,
        note: (fields.note ?? '').trim().slice(0, 1000),
        senderKey,
      },
      locale,
    });

    if (!booking.isBooked) {
      const { slots: remainingSlots } = await loadFreeSlots(
        client,
        bookingPage,
        new Date(),
      );

      return rerender(texts.taken, 409, remainingSlots);
    }

    cancelUrl = booking.cancelUrl;
  }

  return htmlResponse(
    renderConfirmationPage(
      locale,
      texts.confirmedTitle,
      `${texts.confirmedText} ${formatSlot(startsAt, settings.timeZone, locale)} (${settings.timeZone})`,
      cancelUrl,
    ),
  );
};
