import { type ContactEvent } from '../utils/compute-contact-timeline';
import { DEAL_STATUS } from '../utils/opportunity-stages';
import { fetchRecords } from './use-records';

export type TimelinePerson = {
  id: string;
  name: string;
  companyName: string | null;
};

export type ContactTimelineData = {
  persons: TimelinePerson[];
  events: ContactEvent[];
  openDealContactIds: Set<string>;
};

type PersonNode = {
  id: string;
  name?: { firstName?: string | null; lastName?: string | null } | null;
  company?: { name?: string | null } | null;
};

type MessageParticipantNode = {
  personId?: string | null;
  message?: { receivedAt?: string | null; subject?: string | null } | null;
};

type CalendarParticipantNode = {
  personId?: string | null;
  calendarEvent?: { startsAt?: string | null; title?: string | null } | null;
};

type TaskTargetNode = {
  targetPersonId?: string | null;
  task?: {
    dueAt?: string | null;
    status?: string | null;
    title?: string | null;
  } | null;
};

type NoteTargetNode = {
  targetPersonId?: string | null;
  note?: { createdAt?: string | null; title?: string | null } | null;
};

type OpportunityNode = { pointOfContactId?: string | null };

export const MAX_PAGES = 10;

const NOT_NULL = { is: 'NOT_NULL' };

const toEvent = (
  personId: string | null | undefined,
  at: string | null | undefined,
  kind: ContactEvent['kind'],
  title: string | null | undefined,
): ContactEvent[] =>
  personId && at ? [{ personId, at, kind, title: title ?? '' }] : [];

export const fetchContactTimelineData =
  async (): Promise<ContactTimelineData> => {
    const [
      personNodes,
      messageParticipants,
      calendarParticipants,
      taskTargets,
      noteTargets,
      openDeals,
    ] = await Promise.all([
      fetchRecords<PersonNode>(
        'people',
        { orderBy: [{ name: { firstName: 'AscNullsLast' } }] },
        {
          id: true,
          name: { firstName: true, lastName: true },
          company: { name: true },
        },
        MAX_PAGES,
      ),
      fetchRecords<MessageParticipantNode>(
        'messageParticipants',
        { filter: { personId: NOT_NULL } },
        { personId: true, message: { receivedAt: true, subject: true } },
        MAX_PAGES,
      ),
      fetchRecords<CalendarParticipantNode>(
        'calendarEventParticipants',
        { filter: { personId: NOT_NULL } },
        { personId: true, calendarEvent: { startsAt: true, title: true } },
        MAX_PAGES,
      ),
      fetchRecords<TaskTargetNode>(
        'taskTargets',
        { filter: { targetPersonId: NOT_NULL } },
        {
          targetPersonId: true,
          task: { dueAt: true, status: true, title: true },
        },
        MAX_PAGES,
      ),
      fetchRecords<NoteTargetNode>(
        'noteTargets',
        { filter: { targetPersonId: NOT_NULL } },
        { targetPersonId: true, note: { createdAt: true, title: true } },
        MAX_PAGES,
      ),
      fetchRecords<OpportunityNode>(
        'opportunities',
        { filter: { dealStatus: { eq: DEAL_STATUS.OPEN } } },
        { pointOfContactId: true },
        MAX_PAGES,
      ),
    ]);

    const now = Date.now();

    return {
      persons: personNodes.map((person) => ({
        id: person.id,
        name:
          [person.name?.firstName, person.name?.lastName]
            .filter((part) => part)
            .join(' ') || '?',
        companyName: person.company?.name ?? null,
      })),
      events: [
        ...messageParticipants.flatMap((participant) =>
          toEvent(
            participant.personId,
            participant.message?.receivedAt,
            'EMAIL',
            participant.message?.subject,
          ),
        ),
        ...calendarParticipants.flatMap((participant) => {
          const startsAt = participant.calendarEvent?.startsAt;

          return toEvent(
            participant.personId,
            startsAt,
            startsAt && new Date(startsAt).getTime() > now
              ? 'PLANNED'
              : 'MEETING',
            participant.calendarEvent?.title,
          );
        }),
        ...taskTargets.flatMap((target) =>
          toEvent(
            target.targetPersonId,
            target.task?.dueAt,
            target.task?.status === 'DONE' ? 'DONE' : 'PLANNED',
            target.task?.title,
          ),
        ),
        ...noteTargets.flatMap((target) =>
          toEvent(
            target.targetPersonId,
            target.note?.createdAt,
            'NOTE',
            target.note?.title,
          ),
        ),
      ],
      openDealContactIds: new Set(
        openDeals.flatMap((deal) =>
          deal.pointOfContactId ? [deal.pointOfContactId] : [],
        ),
      ),
    };
  };
