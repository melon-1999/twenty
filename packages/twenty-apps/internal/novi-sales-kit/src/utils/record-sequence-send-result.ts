import { SEQUENCE_SEND_STATUS } from '../objects/sequence-send.object';
import { type RecordClient } from './record-client';

export type SequenceSendResult = {
  sequenceSendId?: string | null;
  // Both stay empty when the email step failed, because a failed step has no
  // output; every sent email names its mailbox.
  connectedAccountId?: string | null;
  headerMessageId?: string | null;
};

type SendWithEnrollment = {
  sendStatus?: string | null;
  enrollment?: { id: string; status?: string | null } | null;
};

export const recordSequenceSendResult = async (
  client: RecordClient,
  { sequenceSendId, connectedAccountId, headerMessageId }: SequenceSendResult,
): Promise<{ sent: boolean }> => {
  if (!sequenceSendId) {
    throw new Error('The id of the sequence email is missing');
  }

  if (connectedAccountId) {
    await client.mutation({
      updateSequenceSend: {
        __args: {
          id: sequenceSendId,
          data: {
            sendStatus: SEQUENCE_SEND_STATUS.SENT,
            headerMessageId: headerMessageId ?? '',
          },
        },
        id: true,
      },
    });

    return { sent: true };
  }

  const result = await client.query({
    sequenceSends: {
      __args: { filter: { id: { eq: sequenceSendId } }, first: 1 },
      edges: {
        node: { sendStatus: true, enrollment: { id: true, status: true } },
      },
    },
  });
  const send = (
    result.sequenceSends as
      | { edges?: { node: SendWithEnrollment }[] }
      | null
      | undefined
  )?.edges?.[0]?.node;

  // A late failure says nothing new about a send that already has a result,
  // and the enrollment may be waiting for a newer attempt by now.
  if (send?.sendStatus !== SEQUENCE_SEND_STATUS.PENDING) {
    return { sent: false };
  }

  const enrollment = send.enrollment;

  // The enrollment stops first: a failed send of an active enrollment means
  // that someone set it back to active and wants the step sent again.
  if (enrollment?.status === 'ACTIVE') {
    await client.mutation({
      updateSequenceEnrollment: {
        __args: {
          id: enrollment.id,
          data: { status: 'FAILED', nextSendAt: null, failureCount: 0 },
        },
        id: true,
      },
    });
  }

  await client.mutation({
    updateSequenceSends: {
      __args: {
        filter: {
          and: [
            { id: { eq: sequenceSendId } },
            { sendStatus: { eq: SEQUENCE_SEND_STATUS.PENDING } },
          ],
        },
        data: { sendStatus: SEQUENCE_SEND_STATUS.FAILED },
      },
      id: true,
    },
  });

  return { sent: false };
};
