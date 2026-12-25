import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchRecordsWithTruncation } from '../use-records';

const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ query: queryMock }),
}));

const page = (id: string, hasNextPage: boolean) => ({
  opportunities: {
    edges: [{ node: { id } }],
    pageInfo: { hasNextPage, endCursor: id },
  },
});

const fetchTwoPages = () =>
  fetchRecordsWithTruncation<{ id: string }>(
    'opportunities',
    {},
    { id: true },
    2,
  );

describe('fetchRecordsWithTruncation', () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it('is truncated when more records exist past the page limit', async () => {
    queryMock
      .mockResolvedValueOnce(page('a', true))
      .mockResolvedValueOnce(page('b', true));

    expect(await fetchTwoPages()).toEqual({
      records: [{ id: 'a' }, { id: 'b' }],
      isTruncated: true,
    });
    expect(queryMock).toHaveBeenCalledTimes(2);
  });

  it('is complete when the last allowed page is the final one', async () => {
    queryMock
      .mockResolvedValueOnce(page('a', true))
      .mockResolvedValueOnce(page('b', false));

    expect(await fetchTwoPages()).toEqual({
      records: [{ id: 'a' }, { id: 'b' }],
      isTruncated: false,
    });
  });
});
