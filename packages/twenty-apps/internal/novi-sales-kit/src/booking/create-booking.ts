import { randomUUID } from 'node:crypto';
import { type RecordClient } from '../utils/record-client';
import { type BookingPage } from './booking-data';
import { type BookingLocale, getBookingTexts } from './booking-texts';
import { type SlotSettings } from './compute-free-slots';
import { formatSlot } from './render-booking-page';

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

// Returns the cancel link for the guest.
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
}): Promise<string | undefined> => {
  const endsAt = new Date(
    request.startsAt.getTime() + settings.durationMinutes * 60 * 1000,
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
          ownerId: bookingPage.ownerId,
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

  const taskId = bookingPage.ownerId
    ? (
        (
          await client.mutation({
            createTask: {
              __args: {
                data: {
                  title: `${getBookingTexts(locale).taskTitle}: ${request.guestName}, ${formatSlot(request.startsAt, settings.timeZone, locale)}`,
                  dueAt: request.startsAt.toISOString(),
                  status: 'TODO',
                  assigneeId: bookingPage.ownerId,
                },
              },
              id: true,
            },
          })
        ).createTask as { id?: string } | undefined
      )?.id
    : undefined;

  // The calendar workflow listens for calendarAccountId so that pages without
  // a calendar account start no workflow run at all.
  if (taskId || bookingPage.calendarAccountId) {
    await client.mutation({
      updateBooking: {
        __args: {
          id: bookingId,
          data: {
            ...(taskId ? { taskId } : {}),
            ...(bookingPage.calendarAccountId
              ? { calendarAccountId: bookingPage.calendarAccountId }
              : {}),
          },
        },
        id: true,
      },
    });
  }

  return cancelUrl;
};
