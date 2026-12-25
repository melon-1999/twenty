import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPipelines } from '../fetch-pipelines';
import { fetchMetadataObjects } from '../metadata-client';
import { setupDeals } from '../setup-deals';
import { setupPipeline } from '../setup-pipeline';

vi.mock('../backfill-deal-dates');
vi.mock('../fetch-pipelines');
vi.mock('../metadata-client');
vi.mock('../record-client', () => ({
  createRecordClient: () => ({
    query: async () => ({}),
    mutation: async () => ({}),
  }),
}));
vi.mock('../seed-templates');
vi.mock('../setup-deal-labels');
vi.mock('../setup-opportunity-stages');
vi.mock('../setup-pipeline');

const PIPELINE = {
  id: 'abcdef12-0000-4000-8000-000000000000',
  name: 'Service',
  stages: 'Neu',
};

const mockStages = (values: string[]) =>
  vi.mocked(fetchMetadataObjects).mockResolvedValue([
    {
      id: 'opportunity',
      nameSingular: 'opportunity',
      fieldsList: [
        {
          id: 'stage',
          name: 'stage',
          options: values.map((value) => ({ value })),
        },
      ],
    },
  ] as unknown as Awaited<ReturnType<typeof fetchMetadataObjects>>);

const removedKeys = () =>
  vi
    .mocked(setupPipeline)
    .mock.calls.filter(([, isDeleted]) => isDeleted)
    .map(([pipeline]) => pipeline.key);

describe('setupDeals', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should keep the stages of a pipeline that got its key in the same run', async () => {
    mockStages(['NEW', 'PL_ABCDEF12_NEU', 'PL_00000000_ALT']);
    vi.mocked(fetchPipelines)
      .mockResolvedValueOnce([{ ...PIPELINE, key: null }])
      .mockResolvedValue([{ ...PIPELINE, key: 'ABCDEF12' }]);

    await setupDeals();

    expect(removedKeys()).toEqual(['00000000']);
  });

  it('should keep the stages of a pipeline whose key is not stored yet', async () => {
    mockStages(['PL_ABCDEF12_NEU']);
    vi.mocked(fetchPipelines).mockResolvedValue([{ ...PIPELINE, key: null }]);

    await setupDeals();

    expect(removedKeys()).toEqual([]);
  });

  it('should keep the stages of a pipeline added during the run', async () => {
    mockStages(['PL_ABCDEF12_NEU']);
    vi.mocked(fetchPipelines)
      .mockResolvedValueOnce([])
      .mockResolvedValue([{ ...PIPELINE, key: 'ABCDEF12' }]);

    await setupDeals();

    expect(removedKeys()).toEqual([]);
  });
});
