import { type RoutePayload } from 'twenty-sdk/define';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  handleTrackingClick,
  handleTrackingPreferencesSubmit,
  handleTrackingPreferencesView,
} from '../handle-tracking-request';

const { queryMock, mutationMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  mutationMock: vi.fn(),
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ query: queryMock, mutation: mutationMock }),
}));

const SEND_ID = '4f64546e-3b88-4cc1-ad0b-5303981a41ec';

const buildSendResult = (emailTracking: string | null) => ({
  sequenceSends: {
    edges: [
      {
        node: {
          id: SEND_ID,
          tracking: 'ALL',
          trackedLinks: '["https://example.com/angebot"]',
          enrollment: { person: { id: 'person', emailTracking } },
        },
      },
    ],
  },
});

const mockSend = (emailTracking: string | null) =>
  queryMock.mockResolvedValue(buildSendResult(emailTracking));

const buildUpdate = (
  currentFilter: Record<string, string>,
  emailTracking: string,
) => ({
  updatePeople: {
    __args: {
      filter: {
        and: [{ id: { eq: 'person' } }, { emailTracking: currentFilter }],
      },
      data: { emailTracking },
    },
    id: true,
  },
});

const buildEvent = (overrides: Record<string, unknown>) =>
  ({
    headers: { 'accept-language': 'de' },
    queryStringParameters: { s: SEND_ID },
    ...overrides,
  }) as unknown as RoutePayload;

const submitLevel = (level: string) =>
  handleTrackingPreferencesSubmit(
    buildEvent({ body: { s: SEND_ID, level }, queryStringParameters: {} }),
  );

describe('email tracking routes', () => {
  beforeEach(() => {
    mutationMock.mockResolvedValue({ updatePeople: [{ id: 'person' }] });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  it('should still forward to the link when counting the click fails', async () => {
    mockSend('ALL');
    mutationMock.mockRejectedValue(new Error('database down'));

    const response = await handleTrackingClick(
      buildEvent({ queryStringParameters: { s: SEND_ID, l: '0' } }),
    );

    expect(mutationMock).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(200);
    expect(response.body).toContain('https://example.com/angebot');
  });

  it.each([
    ['ALL', 'CLICKS'],
    ['ALL', 'NONE'],
    ['CLICKS', 'NONE'],
  ])('should let the link lower tracking from %s to %s', async (from, to) => {
    mockSend(from);

    expect((await submitLevel(to)).status).toBe(200);
    expect(mutationMock).toHaveBeenCalledWith(buildUpdate({ eq: from }, to));
  });

  it('should restrict a person without a recorded choice', async () => {
    vi.stubEnv('EMAIL_TRACKING_DEFAULT', 'ALL');
    mockSend(null);

    expect((await submitLevel('CLICKS')).status).toBe(200);
    expect(mutationMock).toHaveBeenCalledWith(
      buildUpdate({ is: 'NULL' }, 'CLICKS'),
    );
  });

  it('should not undo a stricter choice made at the same time', async () => {
    queryMock
      .mockResolvedValueOnce(buildSendResult('ALL'))
      .mockResolvedValueOnce(buildSendResult('NONE'));
    mutationMock.mockResolvedValue({ updatePeople: [] });

    expect((await submitLevel('CLICKS')).status).toBe(403);
    expect(mutationMock).toHaveBeenCalledTimes(1);
  });

  it('should save against the new choice when it still restricts', async () => {
    queryMock
      .mockResolvedValueOnce(buildSendResult('ALL'))
      .mockResolvedValueOnce(buildSendResult('CLICKS'));
    mutationMock.mockResolvedValueOnce({ updatePeople: [] });

    expect((await submitLevel('NONE')).status).toBe(200);
    expect(mutationMock).toHaveBeenLastCalledWith(
      buildUpdate({ eq: 'CLICKS' }, 'NONE'),
    );
  });

  it('should not claim to have saved after three lost attempts', async () => {
    mockSend('ALL');
    mutationMock.mockResolvedValue({ updatePeople: [] });

    const response = await submitLevel('NONE');

    expect(response.status).toBe(409);
    expect(response.body).toContain('Nicht gespeichert');
    expect(mutationMock).toHaveBeenCalledTimes(3);
  });

  it.each([
    ['NONE', 'ALL'],
    ['NONE', 'CLICKS'],
    ['CLICKS', 'ALL'],
    [null, 'ALL'],
  ])('should refuse to raise tracking from %s to %s', async (from, to) => {
    mockSend(from);

    expect((await submitLevel(to)).status).toBe(403);
    expect(mutationMock).not.toHaveBeenCalled();
  });

  it('should not record a consent that only repeats the default', async () => {
    vi.stubEnv('EMAIL_TRACKING_DEFAULT', 'ALL');
    mockSend(null);

    expect((await submitLevel('ALL')).status).toBe(200);
    expect(mutationMock).not.toHaveBeenCalled();
  });

  it('should reject names every object inherits as a level', async () => {
    mockSend('ALL');

    expect((await submitLevel('constructor')).status).toBe(404);
    expect(mutationMock).not.toHaveBeenCalled();
  });

  it('should only offer levels up to the current one', async () => {
    mockSend('CLICKS');

    const { body: page } = await handleTrackingPreferencesView(buildEvent({}));

    expect(page).toContain('value="CLICKS" checked');
    expect(page).toContain('value="NONE"');
    expect(page).not.toContain('value="ALL"');
  });
});
