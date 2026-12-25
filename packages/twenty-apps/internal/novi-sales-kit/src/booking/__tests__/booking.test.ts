import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import addBookingToCalendarWorkflow from '../../workflows/add-booking-to-calendar.workflow';
import { fetchBusyIntervals } from '../booking-data';
import { isBookingLimitReached } from '../check-booking-limits';
import { handleBookingCancelSubmit } from '../handle-booking-cancel';
import {
  handleBookingPageView,
  handleBookingSubmit,
} from '../handle-booking-request';
import { createFakeRecordClient } from './create-fake-record-client';

const fakeClient = vi.hoisted(() => ({ current: undefined as unknown }));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => fakeClient.current,
}));

const NOW = new Date('2026-03-02T06:00:00.000Z');
const SLOT = '2026-03-03T09:00:00.000Z';
const SLOT_END = '2026-03-03T09:30:00.000Z';
const BOOKING_ID = '5f0c8f0e-6d0e-4c5b-9c0a-0d6f5c1f7a11';

const PAGE = {
  id: 'page-id',
  name: 'Erstgespräch',
  slug: 'intro',
  isActive: true,
  ownerId: 'owner-id',
  timeZone: 'Europe/Berlin',
  calendarAccountId: 'account-id',
};

const useClient = (...args: Parameters<typeof createFakeRecordClient>) => {
  const fake = createFakeRecordClient(...args);

  fakeClient.current = fake.client;

  return fake;
};

const submit = (guest: string) =>
  handleBookingSubmit({
    headers: {},
    body: {
      page: PAGE.slug,
      startsAt: SLOT,
      guestName: guest,
      guestEmail: `${guest}@example.com`,
      note: 'Hello',
    },
  } as unknown as Parameters<typeof handleBookingSubmit>[0]);

const view = () =>
  handleBookingPageView({
    headers: {},
    queryStringParameters: { page: PAGE.slug },
  } as unknown as Parameters<typeof handleBookingPageView>[0]);

const cancel = () =>
  handleBookingCancelSubmit({
    headers: {},
    body: { b: BOOKING_ID },
  } as unknown as Parameters<typeof handleBookingCancelSubmit>[0]);

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('busy times', () => {
  const from = new Date('2026-03-01T00:00:00.000Z');
  const to = new Date('2026-04-01T00:00:00.000Z');
  const calendarEvent = { startsAt: SLOT, endsAt: SLOT_END };

  it('should include events without guests from the calendar of the owner', async () => {
    const { client } = createFakeRecordClient({
      calendarChannelEventAssociations: [
        { accountOwnerId: 'owner-id', calendarEvent },
        { accountOwnerId: 'someone-else', calendarEvent },
        {
          accountOwnerId: 'owner-id',
          calendarEvent: { ...calendarEvent, isCanceled: true },
        },
      ],
    });

    expect(await fetchBusyIntervals(client, 'owner-id', from, to)).toEqual([
      { startsAt: new Date(SLOT), endsAt: new Date(SLOT_END) },
    ]);
  });

  it('should read every page of a full calendar', async () => {
    const { client } = createFakeRecordClient({
      bookings: Array.from({ length: 250 }, () => ({
        ownerId: 'owner-id',
        ...calendarEvent,
      })),
      calendarEventParticipants: Array.from({ length: 450 }, () => ({
        workspaceMemberId: 'owner-id',
        calendarEvent,
      })),
    });

    expect(await fetchBusyIntervals(client, 'owner-id', from, to)).toHaveLength(
      700,
    );
  });
});

describe('booking page', () => {
  it('should offer no times and take no booking without an owner', async () => {
    const { mutations } = useClient({
      bookingPages: [{ ...PAGE, ownerId: null }],
    });

    expect((await view()).body).toContain(
      'Zurzeit sind keine Termine frei.',
    );
    expect((await submit('jane')).status).toBe(409);
    expect(mutations).toEqual([]);
  });

  it('should book a free time and hand it to the calendar', async () => {
    const { tables, mutations } = useClient({ bookingPages: [PAGE] });

    expect((await submit('jane')).status).toBe(200);
    expect(tables.bookings).toMatchObject([
      {
        startsAt: SLOT,
        calendarAccountId: 'account-id',
        taskId: 'createTask-id',
      },
    ]);
    expect(mutations.map(({ name }) => name)).not.toContain('deleteBooking');
  });

  it('should never confirm the same time to two simultaneous guests', async () => {
    const { tables, mutations } = useClient({ bookingPages: [PAGE] });
    const responses = await Promise.all([submit('jane'), submit('john')]);
    const confirmed = responses.filter(({ status }) => status === 200);

    expect(confirmed.length).toBeLessThanOrEqual(1);
    expect(tables.bookings).toHaveLength(confirmed.length);
    expect(
      mutations.filter(({ name }) => name === 'createTask'),
    ).toHaveLength(confirmed.length);
    expect((await submit('jill')).status).toBe(confirmed.length ? 409 : 200);
  });

  it('should withdraw when an overlapping booking appears on another page', async () => {
    const { client, tables } = useClient({ bookingPages: [PAGE] });
    const createBooking = client.mutation;

    client.mutation = async (selection) => {
      const result = await createBooking(selection);

      if ('createBooking' in selection) {
        tables.bookings.push({
          id: 'other-booking',
          ownerId: 'owner-id',
          startsAt: '2026-03-03T08:45:00.000Z',
          endsAt: '2026-03-03T09:45:00.000Z',
        });
      }

      return result;
    };

    const response = await submit('jane');
    const html = response.body;

    expect(response.status).toBe(409);
    expect(html).toContain('Dieser Termin ist nicht mehr frei.');
    expect(html).not.toContain(`value="${SLOT}"`);
    expect(tables.bookings).toMatchObject([{ id: 'other-booking' }]);
  });

  it('should confirm and reach the calendar when the task cannot be created', async () => {
    const { tables } = useClient({ bookingPages: [PAGE] }, ['createTask']);

    expect((await submit('jane')).status).toBe(200);
    expect(tables.bookings).toMatchObject([
      { calendarAccountId: 'account-id' },
    ]);
  });

  it('should confirm and create the task when the booking cannot be updated', async () => {
    const { mutations } = useClient({ bookingPages: [PAGE] }, [
      'updateBooking',
    ]);

    expect((await submit('jane')).status).toBe(200);
    expect(mutations.map(({ name }) => name)).toContain('createTask');
  });
});

describe('limit of upcoming bookings per guest', () => {
  const isReached = (status: string | null) =>
    isBookingLimitReached({
      client: createFakeRecordClient({
        bookings: Array.from({ length: 2 }, () => ({
          bookingPageId: 'page-id',
          guestEmail: 'jane@example.com',
          startsAt: SLOT,
          createdAt: '2026-01-01T00:00:00.000Z',
          status,
        })),
      }).client,
      bookingPageId: 'page-id',
      guestEmail: 'jane@example.com',
      senderKey: undefined,
      now: NOW,
    });

  it('should ignore canceled bookings only', async () => {
    expect(await isReached('CANCELED')).toBe(false);
    expect(await isReached('CONFIRMED')).toBe(true);
    expect(await isReached(null)).toBe(true);
  });
});

describe('cancellation', () => {
  it.each(['deleteTask', 'createTask'])(
    'should succeed and try to tell the owner when %s fails',
    async (failingMutation) => {
      const { tables, mutations } = useClient(
        {
          bookings: [
            {
              id: BOOKING_ID,
              ownerId: 'owner-id',
              taskId: 'task-id',
              startsAt: SLOT,
              status: 'CONFIRMED',
            },
          ],
        },
        [failingMutation],
      );

      expect((await cancel()).status).toBe(200);
      expect(tables.bookings).toMatchObject([{ status: 'CANCELED' }]);
      expect(mutations.map(({ name }) => name)).toEqual([
        'updateBooking',
        'deleteTask',
        'createTask',
      ]);
    },
  );
});

describe('calendar invitation', () => {
  it('should not carry text the guest typed', () => {
    const steps = JSON.stringify(addBookingToCalendarWorkflow);

    expect(steps).toContain('properties.after.guestEmail');
    expect(steps).not.toMatch(/properties\.after\.(name|guestName|note)\b/);
  });
});
