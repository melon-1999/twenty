import { createRecordClient } from '../utils/record-client';

const TARGET_FIELD_BY_OBJECT: Record<string, string> = {
  person: 'targetPersonId',
  company: 'targetCompanyId',
  opportunity: 'targetOpportunityId',
};

export const canLogCallOn = (objectNameSingular: string | undefined): boolean =>
  objectNameSingular !== undefined &&
  TARGET_FIELD_BY_OBJECT[objectNameSingular] !== undefined;

type TaskData = Record<string, unknown>;

const createLinkedTask = async (
  data: TaskData,
  targetField: string,
  recordId: string,
): Promise<void> => {
  const client = createRecordClient();
  const created = await client.mutation({
    createTask: { __args: { data }, id: true },
  });
  const taskId = (created.createTask as { id?: string } | undefined)?.id;

  if (taskId) {
    await client.mutation({
      createTaskTarget: {
        __args: { data: { taskId, [targetField]: recordId } },
        id: true,
      },
    });
  }
};

export type LoggedCall = {
  objectNameSingular: string;
  recordId: string;
  assigneeId: string | null;
  title: string;
  outcome: string;
  note: string;
  followUp?: { title: string; date: string };
};

export const logCall = async (call: LoggedCall): Promise<void> => {
  const targetField = TARGET_FIELD_BY_OBJECT[call.objectNameSingular];

  if (!targetField) {
    return;
  }

  await createLinkedTask(
    {
      title: call.title,
      status: 'DONE',
      activityType: 'CALL',
      outcome: call.outcome,
      dueAt: new Date().toISOString(),
      assigneeId: call.assigneeId,
      ...(call.note.trim() ? { bodyV2: { markdown: call.note.trim() } } : {}),
    },
    targetField,
    call.recordId,
  );

  if (call.followUp) {
    await createLinkedTask(
      {
        title: call.followUp.title,
        status: 'TODO',
        activityType: 'CALL',
        dueAt: new Date(`${call.followUp.date}T09:00:00`).toISOString(),
        assigneeId: call.assigneeId,
      },
      targetField,
      call.recordId,
    );
  }
};
