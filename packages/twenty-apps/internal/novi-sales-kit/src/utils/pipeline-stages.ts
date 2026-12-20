export const PIPELINE_STAGE_PREFIX = 'PL_';

const KEY_LENGTH = 8;

const TRANSLITERATIONS: Record<string, string> = {
  Ä: 'AE',
  Ö: 'OE',
  Ü: 'UE',
  ẞ: 'SS',
};

export type PipelineStage = {
  value: string;
  name: string;
  label: string;
};

export type PipelineSnapshot = {
  id?: string | null;
  name?: string | null;
  stages?: string | null;
  key?: string | null;
  viewId?: string | null;
};

export const isPipelineStage = (stage: string | null | undefined): boolean =>
  stage?.startsWith(PIPELINE_STAGE_PREFIX) ?? false;

export const buildPipelineKey = (pipelineId: string): string =>
  pipelineId.replace(/-/g, '').slice(0, KEY_LENGTH).toUpperCase();

export const getPipelineKeyOfStage = (
  stage: string | null | undefined,
): string | undefined =>
  stage && isPipelineStage(stage)
    ? stage.slice(PIPELINE_STAGE_PREFIX.length).split('_')[0]
    : undefined;

export const parseStageNames = (stages: string | null | undefined): string[] =>
  (stages ?? '')
    .split(/[\n,;]/)
    .map((name) => name.trim())
    .filter((name) => name !== '');

const buildStageSlug = (name: string): string =>
  name
    .toUpperCase()
    .replace(/[ÄÖÜẞ]/g, (letter) => TRANSLITERATIONS[letter])
    .normalize('NFD')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

// The value comes from the stage name, so the order can change freely while
// a renamed stage counts as a new one.
export const buildPipelineStages = (
  pipeline: PipelineSnapshot,
  key: string,
): PipelineStage[] => {
  const seenValues = new Set<string>();

  return parseStageNames(pipeline.stages).flatMap((name) => {
    const slug = buildStageSlug(name);
    const value = `${PIPELINE_STAGE_PREFIX}${key}_${slug}`;

    if (slug === '' || seenValues.has(value)) {
      return [];
    }

    seenValues.add(value);

    // Name first: a narrow board column cuts the label off at the end.
    return [{ value, name, label: `${name} (${pipeline.name ?? ''})` }];
  });
};

export const computePipelineStageProbability = (
  stages: PipelineStage[],
  stage: string,
): number | undefined => {
  const index = stages.findIndex((candidate) => candidate.value === stage);

  return index === -1
    ? undefined
    : Math.round(((index + 1) / (stages.length + 1)) * 100);
};
