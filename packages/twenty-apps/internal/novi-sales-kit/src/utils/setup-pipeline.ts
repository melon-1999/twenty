import { type StageOption } from './build-stage-options';
import { fetchPipelines } from './fetch-pipelines';
import {
  createMetadataClient,
  fetchMetadataObjects,
  type MetadataClient,
  type MetadataField,
} from './metadata-client';
import { DEAL_STATUS } from './opportunity-stages';
import {
  buildPipelineKey,
  buildPipelineStages,
  getPipelineKeyOfStage,
  isPipelineStage,
  PIPELINE_STAGE_PREFIX,
  type PipelineSnapshot,
  type PipelineStage,
} from './pipeline-stages';
import { createRecordClient, type RecordClient } from './record-client';

const STAGE_COLORS = ['blue', 'purple', 'sky', 'turquoise', 'yellow', 'pink'];
const BOARD_FIELD_NAMES = [
  'name',
  'amount',
  'company',
  'closeDate',
  'nextActivityAt',
  'activityStatus',
];

type ViewNode = {
  id: string;
  name: string;
  mainGroupByFieldMetadataId?: string | null;
};

type ViewGroupNode = {
  id: string;
  fieldValue: string;
  isVisible: boolean;
  position: number;
};

const isStageInUse = async (
  client: RecordClient,
  stage: string,
): Promise<boolean> => {
  const result = await client.query({
    opportunities: {
      __args: { filter: { stage: { eq: stage } }, first: 1 },
      edges: { node: { id: true } },
    },
  });
  const edges = (result.opportunities as { edges?: unknown[] } | undefined)
    ?.edges;

  return (edges?.length ?? 0) > 0;
};

// Options of other pipelines and the standard stages pass through untouched.
// A stage that was taken off the list stays while deals still sit in it.
const buildNextOptions = async (
  recordClient: RecordClient,
  currentOptions: StageOption[],
  stages: PipelineStage[],
  key: string,
): Promise<StageOption[]> => {
  const ownPrefix = `${PIPELINE_STAGE_PREFIX}${key}_`;
  const foreignOptions = currentOptions.filter(
    (option) => !option.value.startsWith(ownPrefix),
  );
  const ownOptions = currentOptions.filter((option) =>
    option.value.startsWith(ownPrefix),
  );
  const listedOptions = stages.map((stage, index) => ({
    ...ownOptions.find((option) => option.value === stage.value),
    value: stage.value,
    label: stage.label,
    color:
      ownOptions.find((option) => option.value === stage.value)?.color ??
      STAGE_COLORS[index % STAGE_COLORS.length],
  }));
  const keptOptions: StageOption[] = [];

  for (const option of ownOptions) {
    const isListed = stages.some((stage) => stage.value === option.value);

    if (!isListed && (await isStageInUse(recordClient, option.value))) {
      keptOptions.push(option);
    }
  }

  return [...foreignOptions, ...listedOptions, ...keptOptions].map(
    (option, position) => ({ ...option, position }),
  );
};

const haveOptionsChanged = (
  currentOptions: StageOption[],
  nextOptions: StageOption[],
): boolean =>
  currentOptions.length !== nextOptions.length ||
  nextOptions.some(
    (option, index) =>
      option.value !== currentOptions[index].value ||
      option.label !== currentOptions[index].label,
  );

const fetchStageBoards = async (
  client: MetadataClient,
  objectMetadataId: string,
  stageFieldId: string,
): Promise<ViewNode[]> => {
  const result = await client.query({
    getViews: {
      __args: { objectMetadataId, viewTypes: ['KANBAN'] },
      id: true,
      name: true,
      mainGroupByFieldMetadataId: true,
    },
  });

  return ((result.getViews as ViewNode[] | undefined) ?? []).filter(
    (view) => view.mainGroupByFieldMetadataId === stageFieldId,
  );
};

const createBoard = async (
  client: MetadataClient,
  name: string,
  objectMetadataId: string,
  fields: MetadataField[],
): Promise<string | undefined> => {
  const findFieldId = (fieldName: string) =>
    fields.find((field) => field.name === fieldName)?.id;
  const created = (await client.mutation({
    createView: {
      __args: {
        input: {
          name,
          objectMetadataId,
          type: 'KANBAN',
          icon: 'IconLayoutKanban',
          mainGroupByFieldMetadataId: findFieldId('stage'),
          kanbanAggregateOperation: 'SUM',
          kanbanAggregateOperationFieldMetadataId: findFieldId('amount'),
        },
      },
      id: true,
    },
  })) as { createView?: { id?: string } };
  const viewId = created.createView?.id;

  if (!viewId) {
    return undefined;
  }

  await client.mutation({
    createViewFilter: {
      __args: {
        input: {
          viewId,
          fieldMetadataId: findFieldId('dealStatus'),
          operand: 'IS',
          value: [DEAL_STATUS.OPEN],
        },
      },
      id: true,
    },
  });

  const boardFieldIds = BOARD_FIELD_NAMES.map(findFieldId).filter(
    (fieldId) => fieldId !== undefined,
  );

  await client.mutation({
    createManyViewFields: {
      __args: {
        inputs: boardFieldIds.map((fieldMetadataId, position) => ({
          viewId,
          fieldMetadataId,
          position,
          isVisible: true,
        })),
      },
      id: true,
    },
  });

  return viewId;
};

// Every board grouped by stage gets a column per option, so each board has
// to hide the columns that belong to another pipeline.
const syncBoardColumns = async (
  client: MetadataClient,
  boards: ViewNode[],
  pipelineKeyByViewId: Map<string, string>,
  stageOrder: string[],
): Promise<void> => {
  for (const board of boards) {
    const boardKey = pipelineKeyByViewId.get(board.id);
    const result = await client.query({
      getViewGroups: {
        __args: { viewId: board.id },
        id: true,
        fieldValue: true,
        isVisible: true,
        position: true,
      },
    });
    const groups = (result.getViewGroups as ViewGroupNode[] | undefined) ?? [];

    for (const group of groups) {
      const groupKey = getPipelineKeyOfStage(group.fieldValue);

      if (!isPipelineStage(group.fieldValue) && boardKey === undefined) {
        continue;
      }

      const isVisible = groupKey !== undefined && groupKey === boardKey;
      const orderIndex = stageOrder.indexOf(group.fieldValue);
      // A stage that left the list but still holds deals goes to the end.
      const position = !isVisible
        ? group.position
        : orderIndex === -1
          ? stageOrder.length
          : orderIndex;

      if (group.isVisible !== isVisible || group.position !== position) {
        await client.mutation({
          updateViewGroup: {
            __args: {
              input: { id: group.id, update: { isVisible, position } },
            },
            id: true,
          },
        });
      }
    }
  }
};

export const setupPipeline = async (
  pipeline: PipelineSnapshot,
  isDeleted: boolean,
): Promise<void> => {
  if (!pipeline.id) {
    return;
  }

  const recordClient = createRecordClient();
  const metadataClient = createMetadataClient();
  const opportunityObject = (await fetchMetadataObjects(metadataClient)).find(
    (object) => object.nameSingular === 'opportunity',
  );
  const fields = opportunityObject?.fieldsList ?? [];
  const stageField = fields.find((field) => field.name === 'stage');

  if (!opportunityObject || !stageField || !Array.isArray(stageField.options)) {
    return;
  }

  const key = pipeline.key || buildPipelineKey(pipeline.id);
  const stages = isDeleted ? [] : buildPipelineStages(pipeline, key);
  const currentOptions = stageField.options as StageOption[];
  const nextOptions = await buildNextOptions(
    recordClient,
    currentOptions,
    stages,
    key,
  );

  if (haveOptionsChanged(currentOptions, nextOptions)) {
    await metadataClient.mutation({
      updateOneField: {
        __args: {
          input: { id: stageField.id, update: { options: nextOptions } },
        },
        id: true,
      },
    });
  }

  let boards = await fetchStageBoards(
    metadataClient,
    opportunityObject.id,
    stageField.id,
  );
  let viewId = boards.find((board) => board.id === pipeline.viewId)?.id;

  if (isDeleted) {
    if (viewId) {
      await metadataClient.mutation({ deleteView: { __args: { id: viewId } } });
    }

    return;
  }

  const boardName = pipeline.name || 'Pipeline';

  if (!viewId) {
    viewId = await createBoard(
      metadataClient,
      boardName,
      opportunityObject.id,
      fields,
    );
    boards = await fetchStageBoards(
      metadataClient,
      opportunityObject.id,
      stageField.id,
    );
  } else if (boards.find((board) => board.id === viewId)?.name !== boardName) {
    await metadataClient.mutation({
      updateView: {
        __args: { id: viewId, input: { name: boardName } },
        id: true,
      },
    });
  }

  const pipelineKeyByViewId = new Map<string, string>();

  for (const otherPipeline of await fetchPipelines(recordClient)) {
    if (otherPipeline.viewId && otherPipeline.key) {
      pipelineKeyByViewId.set(otherPipeline.viewId, otherPipeline.key);
    }
  }

  if (viewId) {
    pipelineKeyByViewId.set(viewId, key);
  }

  await syncBoardColumns(
    metadataClient,
    boards,
    pipelineKeyByViewId,
    stages.map((stage) => stage.value),
  );

  if (pipeline.key !== key || (pipeline.viewId ?? undefined) !== viewId) {
    await recordClient.mutation({
      updatePipeline: {
        __args: { id: pipeline.id, data: { key, viewId: viewId ?? null } },
        id: true,
      },
    });
  }
};
