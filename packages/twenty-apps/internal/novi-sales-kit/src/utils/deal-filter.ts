export const ALL_OWNERS = 'ALL';
export const NO_OWNER = 'NONE';
export const ALL_PIPELINES = 'ALL';
export const STANDARD_PIPELINE = 'STANDARD';

export type DealFilter = { ownerId: string; pipelineId: string };

export type FilterableDeal = {
  ownerId?: string | null;
  pipelineId?: string | null;
};

export const matchesOwner = (
  ownerId: string | null | undefined,
  filterOwnerId: string,
): boolean =>
  filterOwnerId === ALL_OWNERS ||
  (filterOwnerId === NO_OWNER ? !ownerId : ownerId === filterOwnerId);

export const matchesPipeline = (
  pipelineId: string | null | undefined,
  filterPipelineId: string,
): boolean =>
  filterPipelineId === ALL_PIPELINES ||
  (filterPipelineId === STANDARD_PIPELINE
    ? !pipelineId
    : pipelineId === filterPipelineId);

export const matchesDealFilter = (
  deal: FilterableDeal,
  filter: DealFilter,
): boolean =>
  matchesOwner(deal.ownerId, filter.ownerId) &&
  matchesPipeline(deal.pipelineId, filter.pipelineId);
