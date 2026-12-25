import { BOOKING_STATUS } from '../objects/booking.object';
import { fetchAllPages } from '../utils/next-activity';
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

export const NOT_CANCELED_FILTER = {
  or: [
    { status: { neq: BOOKING_STATUS.CANCELED } },
    { status: { is: 'NULL' } },
  ],
};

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

export const fetchBookedIntervals = async (
  client: RecordClient,
  ownerId: string,
  from: Date,
  to: Date,
  ignoredBookingId?: string,
): Promise<BusyInterval[]> =>
  toIntervals(
    await fetchAllPages<TimedNode>(
      client,
      'bookings',
      {
        and: [
          { ownerId: { eq: ownerId } },
          NOT_CANCELED_FILTER,
          { startsAt: { lt: to.toISOString() } },
          { endsAt: { gt: from.toISOString() } },
          ...(ignoredBookingId ? [{ id: { neq: ignoredBookingId } }] : []),
        ],
      },
      { startsAt: true, endsAt: true },
    ),
  );

const fetchCalendarIntervals = async (
  client: RecordClient,
  objectNamePlural: string,
  ownerFilter: Record<string, unknown>,
  from: Date,
  to: Date,
): Promise<BusyInterval[]> => {
  const records = await fetchAllPages<{ calendarEvent?: TimedNode | null }>(
    client,
    objectNamePlural,
    {
      and: [
        ownerFilter,
        { calendarEvent: { startsAt: { lt: to.toISOString() } } },
        { calendarEvent: { endsAt: { gt: from.toISOString() } } },
      ],
    },
    { calendarEvent: { startsAt: true, endsAt: true, isCanceled: true } },
  );

  return toIntervals(
    records.flatMap(({ calendarEvent }) =>
      calendarEvent ? [calendarEvent] : [],
    ),
  );
};

export const fetchBusyIntervals = async (
  client: RecordClient,
  ownerId: string,
  from: Date,
  to: Date,
): Promise<BusyInterval[]> => {
  const intervals = await Promise.all([
    fetchBookedIntervals(client, ownerId, from, to),
    fetchCalendarIntervals(
      client,
      'calendarEventParticipants',
      { workspaceMemberId: { eq: ownerId } },
      from,
      to,
    ),
    // Events without guests, such as focus time, have no participants at all
    // and are only reachable through the owner's synced calendar.
    fetchCalendarIntervals(
      client,
      'calendarChannelEventAssociations',
      { accountOwnerId: { eq: ownerId } },
      from,
      to,
    ),
  ]);

  return intervals.flat();
};
