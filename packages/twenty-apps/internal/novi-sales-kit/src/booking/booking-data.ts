import { BOOKING_STATUS } from '../objects/booking.object';
import { type RecordClient } from '../utils/record-client';
import { type BusyInterval } from './compute-free-slots';

export type BookingPage = {
  id: string;
  name?: string | null;
  slug?: string | null;
  isActive?: boolean | null;
  intro?: string | null;
  durationMinutes?: number | null;
  dayStartHour?: number | null;
  dayEndHour?: number | null;
  minNoticeHours?: number | null;
  daysAhead?: number | null;
  timeZone?: string | null;
  calendarAccountId?: string | null;
  bufferMinutes?: number | null;
  holidayRegion?: string | null;
  blockedDates?: string | null;
  ownerId?: string | null;
  owner?: {
    name?: { firstName?: string | null; lastName?: string | null } | null;
  } | null;
};

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

type TimedNode = {
  startsAt?: string | null;
  endsAt?: string | null;
  isCanceled?: boolean | null;
};

const MAX_BUSY_RECORDS = 500;

export const fetchBookingPage = async (
  client: RecordClient,
  slug: string,
): Promise<BookingPage | undefined> => {
  const result = await client.query({
    bookingPages: {
      __args: {
        filter: { and: [{ slug: { eq: slug } }, { isActive: { eq: true } }] },
        first: 1,
      },
      edges: {
        node: {
          id: true,
          name: true,
          slug: true,
          isActive: true,
          intro: true,
          durationMinutes: true,
          dayStartHour: true,
          dayEndHour: true,
          minNoticeHours: true,
          daysAhead: true,
          timeZone: true,
          calendarAccountId: true,
          bufferMinutes: true,
          holidayRegion: true,
          blockedDates: true,
          ownerId: true,
          owner: { name: { firstName: true, lastName: true } },
        },
      },
    },
  });

  return (result.bookingPages as Connection<BookingPage>)?.edges?.[0]?.node;
};

const toIntervals = (nodes: TimedNode[]): BusyInterval[] =>
  nodes.flatMap((node) =>
    node.startsAt && node.endsAt && !node.isCanceled
      ? [{ startsAt: new Date(node.startsAt), endsAt: new Date(node.endsAt) }]
      : [],
  );

const fetchBookedIntervals = async (
  client: RecordClient,
  ownerId: string,
  from: Date,
  to: Date,
): Promise<BusyInterval[]> => {
  const result = await client.query({
    bookings: {
      __args: {
        filter: {
          and: [
            { ownerId: { eq: ownerId } },
            {
              or: [
                { status: { neq: BOOKING_STATUS.CANCELED } },
                { status: { is: 'NULL' } },
              ],
            },
            { startsAt: { lt: to.toISOString() } },
            { endsAt: { gt: from.toISOString() } },
          ],
        },
        first: MAX_BUSY_RECORDS,
      },
      edges: { node: { startsAt: true, endsAt: true } },
    },
  });

  return toIntervals(
    ((result.bookings as Connection<TimedNode>)?.edges ?? []).map(
      (edge) => edge.node,
    ),
  );
};

const fetchCalendarIntervals = async (
  client: RecordClient,
  ownerId: string,
  from: Date,
  to: Date,
): Promise<BusyInterval[]> => {
  const result = await client.query({
    calendarEventParticipants: {
      __args: {
        filter: {
          and: [
            { workspaceMemberId: { eq: ownerId } },
            { calendarEvent: { startsAt: { lt: to.toISOString() } } },
            { calendarEvent: { endsAt: { gt: from.toISOString() } } },
          ],
        },
        first: MAX_BUSY_RECORDS,
      },
      edges: {
        node: {
          calendarEvent: { startsAt: true, endsAt: true, isCanceled: true },
        },
      },
    },
  });
  const participants = result.calendarEventParticipants as Connection<{
    calendarEvent?: TimedNode | null;
  }>;

  return toIntervals(
    (participants?.edges ?? []).flatMap((edge) =>
      edge.node.calendarEvent ? [edge.node.calendarEvent] : [],
    ),
  );
};

export const fetchBusyIntervals = async (
  client: RecordClient,
  ownerId: string,
  from: Date,
  to: Date,
): Promise<BusyInterval[]> => {
  const [booked, calendar] = await Promise.all([
    fetchBookedIntervals(client, ownerId, from, to),
    fetchCalendarIntervals(client, ownerId, from, to),
  ]);

  return [...booked, ...calendar];
};
