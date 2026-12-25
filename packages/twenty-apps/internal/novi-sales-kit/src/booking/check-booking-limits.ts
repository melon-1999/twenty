import { createHash } from 'node:crypto';
import { type RecordClient } from '../utils/record-client';
import { NOT_CANCELED_FILTER } from './booking-data';

export const MAX_UPCOMING_BOOKINGS_PER_GUEST = 2;
export const MAX_BOOKINGS_PER_SENDER_PER_DAY = 3;
export const MAX_BOOKINGS_PER_PAGE_PER_HOUR = 10;

const HOUR_IN_MILLISECONDS = 60 * 60 * 1000;

type Connection = { edges?: { node: { id: string } }[] } | null | undefined;

// Only the entry the reverse proxy appended is trustworthy; anything before
// it is supplied by the caller and can be made up.
export const getSenderAddress = (
  forwardedFor: string | undefined,
): string | undefined => {
  const lastEntry = forwardedFor?.split(',').pop()?.trim();

  return lastEntry && lastEntry.length > 0 ? lastEntry : undefined;
};

// Stored instead of the address so that records hold no IP address.
export const buildSenderKey = (
  senderAddress: string | undefined,
  scopeId: string,
): string | undefined =>
  senderAddress
    ? createHash('sha256')
        .update(`${scopeId}:${senderAddress}`)
        .digest('hex')
        .slice(0, 32)
    : undefined;

const reachesLimit = async (
  client: RecordClient,
  conditions: Record<string, unknown>[],
  limit: number,
): Promise<boolean> => {
  const result = await client.query({
    bookings: {
      __args: { filter: { and: conditions }, first: limit },
      edges: { node: { id: true } },
    },
  });

  return ((result.bookings as Connection)?.edges?.length ?? 0) >= limit;
};

export const isBookingLimitReached = async ({
  client,
  bookingPageId,
  guestEmail,
  senderKey,
  now,
}: {
  client: RecordClient;
  bookingPageId: string;
  guestEmail: string;
  senderKey: string | undefined;
  now: Date;
}): Promise<boolean> => {
  const onPage = { bookingPageId: { eq: bookingPageId } };
  const createdSince = (hours: number) => ({
    createdAt: {
      gte: new Date(now.getTime() - hours * HOUR_IN_MILLISECONDS).toISOString(),
    },
  });

  const checks = [
    reachesLimit(
      client,
      [
        onPage,
        { guestEmail: { eq: guestEmail } },
        { startsAt: { gt: now.toISOString() } },
        NOT_CANCELED_FILTER,
      ],
      MAX_UPCOMING_BOOKINGS_PER_GUEST,
    ),
    reachesLimit(
      client,
      [onPage, createdSince(1)],
      MAX_BOOKINGS_PER_PAGE_PER_HOUR,
    ),
  ];

  if (senderKey) {
    checks.push(
      reachesLimit(
        client,
        [onPage, { senderKey: { eq: senderKey } }, createdSince(24)],
        MAX_BOOKINGS_PER_SENDER_PER_DAY,
      ),
    );
  }

  return (await Promise.all(checks)).some(Boolean);
};
