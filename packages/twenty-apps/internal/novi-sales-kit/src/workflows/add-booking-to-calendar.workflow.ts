import { defineWorkflow } from 'twenty-sdk/define';
import {
  BOOKING_CALENDAR_ACCOUNT_ID_FIELD_UNIVERSAL_IDENTIFIER,
  BOOKING_UNIVERSAL_IDENTIFIER,
} from '../objects/booking.object';

const CREATE_EVENT_STEP_ID = '33c4c413-f8a5-448f-b672-1b7b9e5c43c8';

export default defineWorkflow({
  universalIdentifier: '87140e90-8b93-475f-9df0-4465e76f0e85',
  name: 'Buchung in den Kalender eintragen',
  version: {
    trigger: {
      universalIdentifier: 'd211794f-4479-4469-aea7-bd13c2f199ce',
      name: 'Kalenderkonto an Buchung gesetzt',
      type: 'DATABASE_EVENT',
      settings: {
        objectUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
        action: 'updated',
        fieldUniversalIdentifiers: [
          BOOKING_CALENDAR_ACCOUNT_ID_FIELD_UNIVERSAL_IDENTIFIER,
        ],
      },
      nextStepIds: [CREATE_EVENT_STEP_ID],
    },
    steps: [
      {
        universalIdentifier: CREATE_EVENT_STEP_ID,
        name: 'Kalendertermin anlegen',
        type: 'CREATE_CALENDAR_EVENT',
        input: {
          connectedAccountId: '{{trigger.properties.after.calendarAccountId}}',
          // The address is unconfirmed: guest name and note stay out of the
          // invitation so the page cannot be used to send text to strangers.
          title: 'Gebuchter Termin',
          description:
            'Termin absagen: {{trigger.properties.after.cancelUrl}}',
          startsAt: '{{trigger.properties.after.startsAt}}',
          endsAt: '{{trigger.properties.after.endsAt}}',
          isFullDay: false,
          timeZone: '{{trigger.properties.after.timeZone}}',
          attendees: '{{trigger.properties.after.guestEmail}}',
          sendInvitations: true,
          addConferencing: false,
        },
        nextStepIds: [],
      },
    ],
  },
});
