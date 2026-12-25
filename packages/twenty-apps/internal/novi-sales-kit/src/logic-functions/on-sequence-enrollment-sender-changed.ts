import { defineLogicFunction, type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createApplicationRecordClient } from '../utils/record-client';

type EnrollmentSnapshot = { senderId?: string | null };

const handler = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<EnrollmentSnapshot>>,
): Promise<void> => {
  const client = createApplicationRecordClient();

  for (const { recordId, properties, workspaceMemberId } of batch.events) {
    const before = 'before' in properties ? properties.before : undefined;
    const after = 'after' in properties ? properties.after : undefined;
    const senderId = after?.senderId;

    // Unlike createdBy, which a request may fill itself, the member of the
    // event is set by the server. The API and workflows have none.
    if (
      !workspaceMemberId ||
      !senderId ||
      senderId === before?.senderId ||
      senderId === workspaceMemberId
    ) {
      continue;
    }

    await client.mutation({
      updateSequenceEnrollments: {
        __args: {
          filter: {
            and: [{ id: { eq: recordId } }, { senderId: { eq: senderId } }],
          },
          data: { status: 'FAILED', nextSendAt: null, failureCount: 0 },
        },
        id: true,
      },
    });
  }
};

export default defineLogicFunction({
  universalIdentifier: 'a67e6bda-34e1-4e25-97f9-7c243df6df46',
  name: 'on-sequence-enrollment-sender-changed',
  description:
    'Stops an enrollment when a member picks the mailbox of someone else.',
  timeoutSeconds: 60,
  databaseEventTriggerSettings: {
    eventName: 'sequenceEnrollment.*',
    updatedFields: ['senderId'],
    batchMode: true,
  },
  handler,
});
