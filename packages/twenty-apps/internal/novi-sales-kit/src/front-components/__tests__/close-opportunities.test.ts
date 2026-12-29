import { beforeEach, describe, expect, it, vi } from 'vitest';

import { closeOpportunitiesWithResult } from '../close-opportunities';

const { mutationMock, enqueueSnackbarMock } = vi.hoisted(() => ({
  mutationMock: vi.fn(),
  enqueueSnackbarMock: vi.fn(),
}));

vi.mock('twenty-sdk/front-component', () => ({
  enqueueSnackbar: enqueueSnackbarMock,
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ mutation: mutationMock }),
}));

const close = (recordIds: string[], locale = 'de-DE') =>
  closeOpportunitiesWithResult({
    recordIds,
    data: { dealStatus: 'WON' },
    locale,
    successMessage: 'success',
    errorMessage: 'error',
  });

const failFor = (...failingIds: string[]) =>
  mutationMock.mockImplementation(({ updateOpportunity }) =>
    failingIds.includes(updateOpportunity.__args.id)
      ? Promise.reject(new Error('rejected'))
      : Promise.resolve({}),
  );

describe('closeOpportunities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    failFor();
  });

  it('reports success when every deal was updated', async () => {
    expect(await close(['a', 'b'])).toEqual({
      succeededCount: 2,
      failedCount: 0,
    });

    expect(enqueueSnackbarMock).toHaveBeenCalledExactlyOnceWith({
      message: 'success',
      variant: 'success',
    });
  });

  it('updates the remaining deals after a failure and reports both counts', async () => {
    failFor('a');

    expect(await close(['a', 'b', 'c'])).toEqual({
      succeededCount: 2,
      failedCount: 1,
    });

    expect(
      mutationMock.mock.calls.map(
        ([{ updateOpportunity }]) => updateOpportunity.__args.id,
      ),
    ).toEqual(['a', 'b', 'c']);
    expect(enqueueSnackbarMock).toHaveBeenCalledExactlyOnceWith({
      message: '2 von 3 Deals geändert, 1 fehlgeschlagen',
      variant: 'warning',
    });
  });

  it('reports an error when every deal failed', async () => {
    failFor('a', 'b');

    await close(['a', 'b'], 'en');

    expect(enqueueSnackbarMock).toHaveBeenCalledExactlyOnceWith({
      message: '0 of 2 deals updated, 2 failed',
      variant: 'error',
    });
  });

  it('keeps the plain error message for a single deal', async () => {
    failFor('a');

    await close(['a']);

    expect(enqueueSnackbarMock).toHaveBeenCalledExactlyOnceWith({
      message: 'error',
      variant: 'error',
    });
  });
});
