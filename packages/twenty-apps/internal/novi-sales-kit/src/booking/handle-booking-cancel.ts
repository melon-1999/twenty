import { type RoutePayload } from 'twenty-sdk/define';
import { type Response } from 'twenty-sdk/logic-function';
import { BOOKING_STATUS } from '../objects/booking.object';
import { createRecordClient, type RecordClient } from '../utils/record-client';
import { isUuid } from '../utils/is-uuid';
import { type BookingLocale, getBookingLocale, getBookingTexts } from './booking-texts';
import { htmlResponse, readFormFields } from './handle-booking-request';
import {
  formatSlot,
  renderCancelPage,
  renderMessagePage,
} from './render-booking-page';
import { runFollowUp } from './run-follow-up';

const FALLBACK_TIME_ZONE = 'Europe/Berlin';

type StoredBooking = {
  id: string;
  status?: string | null;
  startsAt?: string | null;
  timeZone?: string | null;
  guestName?: string | null;
  ownerId?: string | null;
  taskId?: string | null;
  calendarAccountId?: string | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const findBooking = async (
  client: RecordClient,
  bookingId: string,
): Promise<StoredBooking | undefined> => {
  if (!isUuid(bookingId)) {
    return undefined;
  }

  const result = await client.query({
    bookings: {
      __args: { filter: { id: { eq: bookingId } }, first: 1 },
      edges: {
        node: {
          id: true,
          status: true,
          startsAt: true,
          timeZone: true,
          guestName: true,
          ownerId: true,
          taskId: true,
          calendarAccountId: true,
        },
      },
    },
  });

  return (result.bookings as Connection<StoredBooking>)?.edges?.[0]?.node;
};

type CheckedBooking =
  | { isCancelable: true; booking: StoredBooking; startsAt: Date; timeZone: string }
  | { isCancelable: false; response: Response };

const checkBooking = (
  booking: StoredBooking | undefined,
  locale: BookingLocale,
): CheckedBooking => {
  const texts = getBookingTexts(locale);
  const reject = (text: string, status: number): CheckedBooking => ({
    isCancelable: false,
    response: htmlResponse(
      renderMessagePage(locale, texts.cancelTitle, text),
      status,
    ),
  });

  if (!booking?.startsAt) {
    return reject(texts.cancelInvalid, 404);
  }

  if (booking.status === BOOKING_STATUS.CANCELED) {
    return reject(texts.alreadyCanceled, 409);
  }

  const startsAt = new Date(booking.startsAt);

  if (startsAt.getTime() <= Date.now()) {
    return reject(texts.cancelPast, 409);
  }

  return {
    isCancelable: true,
    booking,
    startsAt,
    timeZone: booking.timeZone || FALLBACK_TIME_ZONE,
  };
};

const formatBookingSlot = (startsAt: Date, timeZone: string, locale: BookingLocale) =>
  `${formatSlot(startsAt, timeZone, locale)} (${timeZone})`;

// Mail scanners open links, so the GET only asks and the POST cancels.
export const handleBookingCancelView = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const bookingId = event.queryStringParameters?.b ?? '';
  const checked = checkBooking(
    await findBooking(createRecordClient(), bookingId),
    locale,
  );

  if (!checked.isCancelable) {
    return checked.response;
  }

  return htmlResponse(
    renderCancelPage(
      locale,
      formatBookingSlot(checked.startsAt, checked.timeZone, locale),
      checked.booking.id,
    ),
  );
};

export const handleBookingCancelSubmit = async (
  event: RoutePayload,
): Promise<Response> => {
  const locale = getBookingLocale(event.headers['accept-language']);
  const texts = getBookingTexts(locale);
  const bookingId =
    readFormFields(event).b ?? event.queryStringParameters?.b ?? '';
  const client = createRecordClient();
  const checked = checkBooking(await findBooking(client, bookingId), locale);

  if (!checked.isCancelable) {
    return checked.response;
  }

  const { booking, startsAt, timeZone } = checked;

  await client.mutation({
    updateBooking: {
      __args: { id: booking.id, data: { status: BOOKING_STATUS.CANCELED } },
      id: true,
    },
  });

  const { taskId, ownerId } = booking;

  if (taskId) {
    await runFollowUp('Deleting the task of a canceled booking', async () => {
      await client.mutation({
        deleteTask: { __args: { id: taskId }, id: true },
      });
    });
  }

  if (ownerId) {
    await runFollowUp('Creating the cancellation task', async () => {
      await client.mutation({
        createTask: {
          __args: {
            data: {
              title: `${texts.canceledTaskTitle}: ${booking.guestName ?? ''}, ${formatSlot(startsAt, timeZone, locale)}`,
              dueAt: new Date().toISOString(),
              status: 'TODO',
              assigneeId: ownerId,
              ...(booking.calendarAccountId
                ? { bodyV2: { markdown: texts.removeCalendarEvent } }
                : {}),
            },
          },
          id: true,
        },
      });
    });
  }

  return htmlResponse(
    renderMessagePage(locale, texts.canceledTitle, texts.canceledText),
  );
};
