import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import {
  AUTOMATION_TRIGGER,
  type AutomationTrigger,
} from '../objects/sales-automation.object';
import { isBlockedByActivityRules } from './activity-rules';
import { createStageMoveChecker } from './enforce-stage-requirements';
import { fetchPipelines } from './fetch-pipelines';
import { createMetadataClient } from './metadata-client';
import { fetchAllPages, fetchOpportunityIdsOfTask } from './next-activity';
import { DEAL_STATUS, WON_STAGE } from './opportunity-stages';
import {
  getPipelineKeyOfStage,
  isPipelineStage,
  type PipelineSnapshot,
} from './pipeline-stages';
import {
  createApplicationRecordClient,
  createRecordClient,
  type RecordClient,
} from './record-client';
import { isRotationActive, type RotationKind } from './round-robin';
import { DELIVERY_FOLLOW_UP } from './seed-templates';
import {
  loadOpportunityFields,
  matchesStage,
  type StageOption,
} from './stage-requirements';

export type SalesAutomation = {
  id: string;
  trigger: AutomationTrigger;
  stage: string | null;
  pipeline: string | null;
  taskTitle: string | null;
  activityType: string | null;
  dueInDays: number | null;
};

type AutomationTarget =
  { targetOpportunityId: string } | { targetLeadId: string };

type OwnedRecord = {
  id?: string | null;
  name?: string | null;
  stage?: string | null;
  status?: string | null;
  dealStatus?: string | null;
  ownerId?: string | null;
  createdBy?: { workspaceMemberId?: string | null } | null;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const DONE_STATUS = 'DONE';

type Connection<TNode> = { edges?: { node: TNode }[] } | null | undefined;

const getAutomationTaskTitle = (
  automation: Pick<SalesAutomation, 'taskTitle'>,
): string => automation.taskTitle?.trim() || 'Nächste Aktivität';

export const buildAutomationTask = (
  automation: Pick<
    SalesAutomation,
    'taskTitle' | 'activityType' | 'dueInDays'
  >,
  recordName: string | null | undefined,
  now: Date,
) => {
  const title = getAutomationTaskTitle(automation);

  return {
    title: recordName ? `${title}: ${recordName}` : title,
    status: 'TODO',
    activityType: automation.activityType ?? 'TASK',
    dueAt: new Date(
      now.getTime() + Math.max(automation.dueInDays ?? 0, 0) * DAY_IN_MS,
    ).toISOString(),
  };
};

export const matchesAutomationStage = (
  automation: SalesAutomation,
  stage: string | null | undefined,
  stageOptions: StageOption[],
): boolean =>
  !automation.stage?.trim() ||
  matchesStage(automation.stage, stage, stageOptions);

const STANDARD_PIPELINE_NAMES = ['standard', 'standard-pipeline'];

// Read from the stage first: the pipeline field follows it a moment later.
export const matchesAutomationPipeline = (
  automation: Pick<SalesAutomation, 'pipeline'>,
  deal: { stage?: string | null; pipelineId?: string | null },
  pipelines: PipelineSnapshot[],
): boolean => {
  const wanted = automation.pipeline?.trim().toLowerCase();

  if (!wanted) {
    return true;
  }

  const key = getPipelineKeyOfStage(deal.stage);

  if (!key && !deal.pipelineId) {
    return STANDARD_PIPELINE_NAMES.includes(wanted);
  }

  const pipeline = pipelines.find((candidate) =>
    key ? candidate.key === key : candidate.id === deal.pipelineId,
  );

  return pipeline?.name?.trim().toLowerCase() === wanted;
};

const fetchPipelinesIfNeeded = async (
  client: RecordClient,
  automations: SalesAutomation[],
): Promise<PipelineSnapshot[]> =>
  automations.some(({ pipeline }) => pipeline?.trim())
    ? fetchPipelines(client)
    : [];

const loadActiveAutomations = async (
  client: RecordClient,
  trigger: AutomationTrigger,
): Promise<SalesAutomation[]> => {
  const result = await client.query({
    salesAutomations: {
      __args: {
        filter: {
          and: [{ isActive: { eq: true } }, { trigger: { eq: trigger } }],
        },
        first: 50,
      },
      edges: {
        node: {
          id: true,
          trigger: true,
          stage: true,
          pipeline: true,
          taskTitle: true,
          activityType: true,
          dueInDays: true,
        },
      },
    },
  });

  return (
    (result.salesAutomations as Connection<SalesAutomation>)?.edges ?? []
  ).map(({ node }) => node);
};

const createAutomationTask = async (
  client: RecordClient,
  automation: SalesAutomation,
  target: AutomationTarget,
  record: { name?: string | null; ownerId?: string | null },
): Promise<void> => {
  const task = await client.mutation({
    createTask: {
      __args: {
        data: {
          ...buildAutomationTask(automation, record.name, new Date()),
          assigneeId: record.ownerId ?? null,
        },
      },
      id: true,
    },
  });
  const taskId = (task.createTask as { id?: string } | undefined)?.id;

  if (taskId) {
    await client.mutation({
      createTaskTarget: {
        __args: { data: { taskId, ...target } },
        id: true,
      },
    });
  }
};

type CurrentDeal = {
  id: string;
  name: string | null;
  stage: string | null;
  dealStatus: string | null;
  pipelineId: string | null;
  ownerId: string | null;
};

const CURRENT_DEAL_NODE = {
  id: true,
  name: true,
  stage: true,
  dealStatus: true,
  pipelineId: true,
  ownerId: true,
};

// The owner may come from the rotation, which runs on the same event, and a
// stage move may be undone by the required-field check, so read it again.
const fetchCurrentDeal = async (
  client: RecordClient,
  opportunityId: string,
): Promise<CurrentDeal | undefined> => {
  const result = await client.query({
    opportunity: {
      __args: { filter: { id: { eq: opportunityId } } },
      ...CURRENT_DEAL_NODE,
    },
  });

  return (result.opportunity as CurrentDeal | null | undefined) ?? undefined;
};

// Without an owner the task would be on nobody's list, so it goes to whoever
// moved the deal.
const withFallbackOwner = (
  deal: CurrentDeal,
  workspaceMemberId: string | null | undefined,
): CurrentDeal => ({
  ...deal,
  ownerId: deal.ownerId ?? workspaceMemberId ?? null,
});

const getAfter = (event: ObjectRecordEvent<OwnedRecord>) =>
  'after' in event.properties ? event.properties.after : undefined;

const getBefore = (event: ObjectRecordEvent<OwnedRecord>) =>
  'before' in event.properties ? event.properties.before : undefined;

type RecordBatch = DatabaseEventBatchPayload<ObjectRecordEvent<OwnedRecord>>;

const OWNER_POLL_MS = 1000;
const MAX_OWNER_POLLS = 15;
const MAX_OWNER_POLLS_WITHOUT_PROGRESS = 5;

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

// The rotation gives new records their owner on the same event, a moment
// later. The whole batch waits together and goes on once no more owners come.
const fetchCreatedRecords = async <
  TRecord extends { id: string; ownerId: string | null },
>(
  batch: RecordBatch,
  kind: RotationKind,
  client: RecordClient,
  fetchByIds: (ids: string[]) => Promise<TRecord[]>,
): Promise<Map<string, TRecord>> => {
  const created = batch.events.flatMap((event) => getAfter(event) ?? []);
  const idsOf = (records: OwnedRecord[]): string[] =>
    records.flatMap(({ id }) => id ?? []);
  const records = new Map(
    (await fetchByIds(idsOf(created))).map((record) => [record.id, record]),
  );
  // Whoever creates a record by hand keeps it, so there is no turn to wait for.
  const rotatedIds = idsOf(
    created.filter(({ createdBy }) => !createdBy?.workspaceMemberId),
  );
  const findUnownedIds = (): string[] =>
    rotatedIds.filter((id) => records.get(id)?.ownerId === null);
  let unownedIds = findUnownedIds();

  if (unownedIds.length === 0 || !(await isRotationActive(client, kind))) {
    return records;
  }

  let pollsWithoutProgress = 0;

  for (
    let poll = 0;
    poll < MAX_OWNER_POLLS &&
    pollsWithoutProgress < MAX_OWNER_POLLS_WITHOUT_PROGRESS &&
    unownedIds.length > 0;
    poll++
  ) {
    await wait(OWNER_POLL_MS);

    for (const record of await fetchByIds(unownedIds)) {
      records.set(record.id, record);
    }

    const stillUnownedIds = findUnownedIds();

    pollsWithoutProgress =
      stillUnownedIds.length < unownedIds.length ? 0 : pollsWithoutProgress + 1;
    unownedIds = stillUnownedIds;
  }

  return records;
};

export const runNewDealAutomations = async (
  batch: RecordBatch,
): Promise<void> => {
  const client = createRecordClient();
  const applicationClient = createApplicationRecordClient();
  const automations = await loadActiveAutomations(
    applicationClient,
    AUTOMATION_TRIGGER.NEW_DEAL,
  );

  if (automations.length === 0) {
    return;
  }

  const pipelines = await fetchPipelinesIfNeeded(
    applicationClient,
    automations,
  );

  const deals = await fetchCreatedRecords(
    batch,
    'DEAL',
    applicationClient,
    (ids) =>
      fetchAllPages<CurrentDeal>(
        applicationClient,
        'opportunities',
        { id: { in: ids } },
        CURRENT_DEAL_NODE,
      ),
  );

  for (const event of batch.events) {
    const after = getAfter(event);

    if (!after?.id) {
      continue;
    }

    const deal = deals.get(after.id);

    for (const automation of automations) {
      if (!matchesAutomationPipeline(automation, deal ?? after, pipelines)) {
        continue;
      }

      await createAutomationTask(
        client,
        automation,
        { targetOpportunityId: after.id },
        {
          name: deal?.name ?? after.name,
          ownerId: deal?.ownerId ?? after.createdBy?.workspaceMemberId,
        },
      );
    }
  }
};

export const runStageChangeAutomations = async (
  batch: RecordBatch,
): Promise<void> => {
  const client = createRecordClient();
  const applicationClient = createApplicationRecordClient();
  const automations = await loadActiveAutomations(
    applicationClient,
    AUTOMATION_TRIGGER.STAGE_CHANGED,
  );

  if (automations.length === 0) {
    return;
  }

  const pipelines = await fetchPipelinesIfNeeded(
    applicationClient,
    automations,
  );
  const checker = createStageMoveChecker(applicationClient);
  let stageOptions: StageOption[] | undefined;

  for (const event of batch.events) {
    const before = getBefore(event);
    const after = getAfter(event);

    if (!after?.id || !after.stage || before?.stage === after.stage) {
      continue;
    }

    const deal = await fetchCurrentDeal(applicationClient, after.id);

    // The move back for missing fields may still be on its way.
    if (
      !deal ||
      deal.stage !== after.stage ||
      (await checker.findMissingFields(deal.id, before?.stage, after.stage))
        .length > 0
    ) {
      continue;
    }

    stageOptions ??= (await loadOpportunityFields(createMetadataClient()))
      .stageOptions;

    const currentStageOptions = stageOptions;
    const matchingAutomations = automations.filter(
      (automation) =>
        matchesAutomationStage(automation, after.stage, currentStageOptions) &&
        matchesAutomationPipeline(automation, deal, pipelines),
    );

    if (matchingAutomations.length === 0) {
      continue;
    }

    const existingTasks = await fetchTasksOfDeal(applicationClient, deal.id);

    for (const automation of matchingAutomations) {
      if (
        !hasOpenTaskTitled(existingTasks, getAutomationTaskTitle(automation))
      ) {
        await createAutomationTask(
          client,
          automation,
          { targetOpportunityId: deal.id },
          withFallbackOwner(deal, event.workspaceMemberId),
        );
      }
    }
  }
};

type DealTask = {
  id?: string | null;
  title?: string | null;
  status?: string | null;
};

export const fetchTasksOfDeal = async (
  client: RecordClient,
  opportunityId: string,
): Promise<DealTask[]> => {
  const result = await client.query({
    taskTargets: {
      __args: {
        filter: { targetOpportunityId: { eq: opportunityId } },
        first: 200,
      },
      edges: { node: { task: { id: true, title: true, status: true } } },
    },
  });

  return (
    (result.taskTargets as Connection<{ task?: DealTask | null }>)?.edges ?? []
  ).flatMap(({ node }) => (node.task ? [node.task] : []));
};

// Task titles go on with a colon and the name of what they are about.
export const hasOpenTaskTitled = (tasks: DealTask[], title: string): boolean =>
  tasks.some(
    (task) =>
      task.status !== DONE_STATUS &&
      (task.title === title || task.title?.startsWith(`${title}:`)),
  );

const hasOpenTask = async (
  client: RecordClient,
  opportunityId: string,
): Promise<boolean> =>
  (await fetchTasksOfDeal(client, opportunityId)).some(
    ({ status }) => status !== DONE_STATUS,
  );

export const runActivityDoneAutomations = async (
  batch: RecordBatch,
): Promise<void> => {
  const client = createRecordClient();
  const applicationClient = createApplicationRecordClient();
  const automations = await loadActiveAutomations(
    applicationClient,
    AUTOMATION_TRIGGER.ACTIVITY_DONE,
  );

  if (automations.length === 0) {
    return;
  }

  const opportunityIds = new Set<string>();

  for (const event of batch.events) {
    const before = getBefore(event);
    const after = getAfter(event);

    if (
      after?.status !== DONE_STATUS ||
      before?.status === DONE_STATUS ||
      (await isBlockedByActivityRules(applicationClient, event.recordId))
    ) {
      continue;
    }

    for (const opportunityId of await fetchOpportunityIdsOfTask(
      applicationClient,
      event.recordId,
    )) {
      opportunityIds.add(opportunityId);
    }
  }

  const pipelines = await fetchPipelinesIfNeeded(
    applicationClient,
    automations,
  );

  for (const opportunityId of opportunityIds) {
    const deal = await fetchCurrentDeal(applicationClient, opportunityId);

    if (
      !deal ||
      deal.dealStatus !== DEAL_STATUS.OPEN ||
      (await hasOpenTask(applicationClient, opportunityId))
    ) {
      continue;
    }

    for (const automation of automations) {
      if (!matchesAutomationPipeline(automation, deal, pipelines)) {
        continue;
      }

      await createAutomationTask(
        client,
        automation,
        { targetOpportunityId: opportunityId },
        deal,
      );
    }
  }
};

type CurrentLead = { id: string; name: string | null; ownerId: string | null };

export const runNewLeadAutomations = async (
  batch: RecordBatch,
): Promise<void> => {
  const client = createRecordClient();
  const applicationClient = createApplicationRecordClient();
  const automations = await loadActiveAutomations(
    applicationClient,
    AUTOMATION_TRIGGER.NEW_LEAD,
  );

  if (automations.length === 0) {
    return;
  }

  const leads = await fetchCreatedRecords(
    batch,
    'LEAD',
    applicationClient,
    (ids) =>
      fetchAllPages<CurrentLead>(
        applicationClient,
        'leads',
        { id: { in: ids } },
        { id: true, name: true, ownerId: true },
      ),
  );

  for (const event of batch.events) {
    const after = getAfter(event);

    if (!after?.id) {
      continue;
    }

    const lead = leads.get(after.id);

    for (const automation of automations) {
      await createAutomationTask(
        client,
        automation,
        { targetLeadId: after.id },
        {
          name: lead?.name ?? after.name,
          ownerId: lead?.ownerId ?? after.createdBy?.workspaceMemberId,
        },
      );
    }
  }
};

export const runDealWonAutomations = async (
  batch: RecordBatch,
): Promise<void> => {
  const client = createRecordClient();
  const applicationClient = createApplicationRecordClient();
  const automations = await loadActiveAutomations(
    applicationClient,
    AUTOMATION_TRIGGER.DEAL_WON,
  );

  if (automations.length === 0) {
    return;
  }

  const pipelines = await fetchPipelinesIfNeeded(
    applicationClient,
    automations,
  );
  const checker = createStageMoveChecker(applicationClient);

  for (const event of batch.events) {
    const before = getBefore(event);
    const after = getAfter(event);

    if (
      !after?.id ||
      after.dealStatus !== DEAL_STATUS.WON ||
      before?.dealStatus === DEAL_STATUS.WON
    ) {
      continue;
    }

    const deal = await fetchCurrentDeal(applicationClient, after.id);

    if (!deal || deal.dealStatus !== DEAL_STATUS.WON) {
      continue;
    }

    // Winning a deal moves it to the won stage, which is undone together with
    // the status when required fields are missing there.
    if (
      !isPipelineStage(deal.stage) &&
      (await checker.findMissingFields(deal.id, before?.stage, WON_STAGE))
        .length > 0
    ) {
      continue;
    }

    const now = new Date();
    const existingTitles = new Set(
      (await fetchTasksOfDeal(applicationClient, deal.id)).map(
        ({ title }) => title,
      ),
    );

    for (const automation of automations) {
      // A deal reopened by mistake and won again keeps its first set of tasks.
      if (
        !matchesAutomationPipeline(automation, deal, pipelines) ||
        existingTitles.has(
          buildAutomationTask(automation, deal.name, now).title,
        )
      ) {
        continue;
      }

      await createAutomationTask(
        client,
        automation,
        { targetOpportunityId: deal.id },
        withFallbackOwner(deal, event.workspaceMemberId),
      );
    }
  }
};

const findTaskIncludingDeleted = async (
  client: RecordClient,
  taskId: string,
): Promise<{ deletedAt?: string | null } | undefined> => {
  const result = await client.query({
    tasks: {
      __args: {
        filter: {
          and: [
            { id: { eq: taskId } },
            {
              or: [
                { deletedAt: { is: 'NULL' } },
                { deletedAt: { is: 'NOT_NULL' } },
              ],
            },
          ],
        },
        first: 1,
      },
      edges: { node: { id: true, deletedAt: true } },
    },
  });

  return (result.tasks as Connection<{ deletedAt?: string | null }>)
    ?.edges?.[0]?.node;
};

// The caller passes a task id that is the same on every run, so confirming a
// delivery again finds the task, also when it was deleted on purpose.
export const scheduleDeliveryFollowUp = async (
  client: RecordClient,
  deal: { id: string; name?: string | null; ownerId?: string | null },
  deliveryDate: string,
  taskId: string,
): Promise<void> => {
  const { title, status, activityType, dueAt } = buildAutomationTask(
    DELIVERY_FOLLOW_UP,
    deal.name,
    new Date(`${deliveryDate}T09:00:00`),
  );
  const existingTasks = (await fetchTasksOfDeal(client, deal.id)).filter(
    (task) =>
      task.id === taskId || task.title?.startsWith(DELIVERY_FOLLOW_UP.taskTitle),
  );
  const openTask = existingTasks.find((task) => task.status !== DONE_STATUS);

  if (openTask?.id) {
    await client.mutation({
      updateTask: { __args: { id: openTask.id, data: { dueAt } }, id: true },
    });

    return;
  }

  if (existingTasks.length > 0) {
    return;
  }

  const unlinkedTask = await findTaskIncludingDeleted(client, taskId);

  if (unlinkedTask?.deletedAt) {
    return;
  }

  if (!unlinkedTask) {
    await client.mutation({
      createTask: {
        __args: {
          data: {
            id: taskId,
            title,
            status,
            activityType,
            dueAt,
            assigneeId: deal.ownerId ?? null,
          },
        },
        id: true,
      },
    });
  }

  await client.mutation({
    createTaskTarget: {
      __args: { data: { taskId, targetOpportunityId: deal.id } },
      id: true,
    },
  });
};
