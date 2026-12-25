import { randomUUID } from 'node:crypto';
import { type RecordClient } from '../utils/record-client';
import { type BookingPage, fetchBookedIntervals } from './booking-data';
import { type BookingLocale, getBookingTexts } from './booking-texts';
import { type SlotSettings } from './compute-free-slots';
import { formatSlot } from './render-booking-page';
import { runFollowUp } from './run-follow-up';

export type BookingRequest = {
  startsAt: Date;
  guestName: string;
  guestEmail: string;
  note: string;
  senderKey: string | undefined;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const findOrCreatePersonId = async (
  client: RecordClient,
  request: BookingRequest,
): Promise<string | undefined> => {
  const existing = await client.query({
    people: {
      __args: {
        filter: { emails: { primaryEmail: { eq: request.guestEmail } } },
        first: 1,
      },
      edges: { node: { id: true } },
    },
  });
  const existingId = (existing.people as Connection<{ id: string }>)?.edges?.[0]
    ?.node.id;

  if (existingId) {
    return existingId;
  }

  const [firstName, ...lastNameParts] = request.guestName.split(/\s+/);
  const created = await client.mutation({
    createPerson: {
      __args: {
        data: {
          name: { firstName, lastName: lastNameParts.join(' ') },
          emails: { primaryEmail: request.guestEmail },
        },
      },
      id: true,
    },
  });

  return (created.createPerson as { id?: string } | undefined)?.id;
};

export const BOOKING_CANCEL_PATH = '/book-cancel';

export const buildBookingCancelUrl = (
  serverUrl: string | undefined,
  bookingId: string,
): string | undefined =>
  serverUrl
    ? `${serverUrl.replace(/\/+$/, '')}/s${BOOKING_CANCEL_PATH}?b=${encodeURIComponent(bookingId)}`
    : undefined;

export type BookingResult =
  | { isBooked: true; cancelUrl: string | undefined }
  | { isBooked: false };

const MINUTE_IN_MS = 60 * 1000;

const hasCollidingBooking = async ({
  client,
  ownerId,
  bookingId,
  startsAt,
  endsAt,
  bufferMinutes,
}: {
  client: RecordClient;
  ownerId: string;
  bookingId: string;
  startsAt: Date;
  endsAt: Date;
  bufferMinutes: number;
}): Promise<boolean> => {
  const bufferMs = Math.max(0, bufferMinutes) * MINUTE_IN_MS;

  try {
    const collidingIntervals = await fetchBookedIntervals(
      client,
      ownerId,
      new Date(startsAt.getTime() - bufferMs),
      new Date(endsAt.getTime() + bufferMs),
      bookingId,
    );

    return collidingIntervals.length > 0;
  } catch (error) {
    console.error('[sales-kit] Booking collision check failed', error);

    return true;
  }
};

export const createBooking = async ({
  client,
  bookingPage,
  settings,
  request,
  locale,
}: {
  client: RecordClient;
  bookingPage: BookingPage;
  settings: SlotSettings;
  request: BookingRequest;
  locale: BookingLocale;
}): Promise<BookingResult> => {
  const { ownerId, calendarAccountId } = bookingPage;

  if (!ownerId) {
    return { isBooked: false };
  }

  const endsAt = new Date(
    request.startsAt.getTime() + settings.durationMinutes * MINUTE_IN_MS,
  );
  const name = `${bookingPage.name ?? ''}: ${request.guestName}`;
  const personId = await findOrCreatePersonId(client, request);
  // The id is chosen here so the cancel link is on the record from the start.
  const bookingId = randomUUID();
  const cancelUrl = buildBookingCancelUrl(process.env.TWENTY_API_URL, bookingId);

  await client.mutation({
    createBooking: {
      __args: {
        data: {
          id: bookingId,
          name,
          bookingPageId: bookingPage.id,
          ownerId,
          personId,
          startsAt: request.startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          guestName: request.guestName,
          guestEmail: request.guestEmail,
          note: request.note,
          timeZone: settings.timeZone,
          senderKey: request.senderKey,
          cancelUrl,
        },
      },
      id: true,
    },
  });

  // Of two simultaneous requests at least the later one sees the other. Both
  // may withdraw, which frees the time again but never books it twice.
  if (
    await hasCollidingBooking({
      client,
      ownerId,
      bookingId,
      startsAt: request.startsAt,
      endsAt,
      bufferMinutes: settings.bufferMinutes,
    })
  ) {
    await client.mutation({
      deleteBooking: { __args: { id: bookingId }, id: true },
    });

    return { isBooked: false };
  }

  const updateBooking = async (data: Record<string, unknown>) => {
    await client.mutation({
      updateBooking: { __args: { id: bookingId, data }, id: true },
    });
  };

  // The calendar workflow listens for calendarAccountId so that pages without
  // a calendar account start no workflow run at all.
  if (calendarAccountId) {
    await runFollowUp('Handing the booking to the calendar', () =>
      updateBooking({ calendarAccountId }),
    );
  }

  await runFollowUp('Creating the booking task', async () => {
    const created = await client.mutation({
      createTask: {
        __args: {
          data: {
            title: `${getBookingTexts(locale).taskTitle}: ${request.guestName}, ${formatSlot(request.startsAt, settings.timeZone, locale)}`,
            dueAt: request.startsAt.toISOString(),
            status: 'TODO',
            assigneeId: ownerId,
          },
        },
        id: true,
      },
    });
    const taskId = (created.createTask as { id?: string } | undefined)?.id;

    if (taskId) {
      await updateBooking({ taskId });
    }
  });

  return { isBooked: true, cancelUrl };
};
