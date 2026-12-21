import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { createRecordClient } from './record-client';

type RotationMemberRecord = {
  id?: string | null;
  name?: string | null;
  memberId?: string | null;
};

type MemberNode = {
  name?: { firstName?: string | null; lastName?: string | null } | null;
};

export const fillRotationMemberNames = async (
  batch: DatabaseEventBatchPayload<ObjectRecordEvent<RotationMemberRecord>>,
): Promise<void> => {
  const client = createRecordClient();

  for (const event of batch.events) {
    const { properties } = event;
    const after = 'after' in properties ? properties.after : undefined;

    if (!after?.id || !after.memberId || (after.name ?? '').trim().length > 0) {
      continue;
    }

    const result = await client.query({
      workspaceMember: {
        __args: { filter: { id: { eq: after.memberId } } },
        name: { firstName: true, lastName: true },
      },
    });
    const member = result.workspaceMember as MemberNode | null | undefined;
    const name = [member?.name?.firstName, member?.name?.lastName]
      .filter(Boolean)
      .join(' ');

    if (name.length > 0) {
      await client.mutation({
        updateRotationMember: {
          __args: { id: after.id, data: { name } },
          id: true,
        },
      });
    }
  }
};
