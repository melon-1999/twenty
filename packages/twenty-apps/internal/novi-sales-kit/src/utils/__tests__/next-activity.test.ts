import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchAllPages,
  fetchAllPagesWithMeta,
  recomputeNextActivity,
} from '../next-activity';
import { createFakeRecordClient } from './create-fake-record-client';

const buildRecords = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ id: `${index}` }));

describe('fetchAllPages', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should read past 2000 records without a warning', async () => {
    const { client } = createFakeRecordClient({
      records: { leads: () => buildRecords(2450) },
    });

    const leads = await fetchAllPages(client, 'leads', {}, { id: true });

    expect(leads).toHaveLength(2450);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should not report a result that exactly fills the last page as truncated', async () => {
    const { client } = createFakeRecordClient({
      records: { leads: () => buildRecords(400) },
    });

    expect(
      await fetchAllPagesWithMeta(
        client,
        'leads',
        {},
        { id: true },
        { maxPages: 2 },
      ),
    ).toMatchObject({ truncated: false });
  });

  it('should report and log a truncated result', async () => {
    const { client } = createFakeRecordClient({
      records: { leads: () => buildRecords(500) },
    });

    const { items, truncated } = await fetchAllPagesWithMeta(
      client,
      'leads',
      {},
      { id: true },
      { maxPages: 2 },
    );

    expect(items).toHaveLength(400);
    expect(truncated).toBe(true);
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('leads'));
  });

  it('should throw on a truncated result when asked to', async () => {
    const { client } = createFakeRecordClient({
      records: { leads: () => buildRecords(500) },
    });

    await expect(
      fetchAllPages(
        client,
        'leads',
        {},
        { id: true },
        { maxPages: 2, throwOnTruncate: true },
      ),
    ).rejects.toThrow('leads');
  });

  it('should not touch a deal whose tasks could not all be read', async () => {
    const { client, mutations } = createFakeRecordClient({
      records: { taskTargets: () => [] },
      endless: ['taskTargets'],
    });

    await expect(recomputeNextActivity(client, 'deal')).rejects.toThrow();
    expect(mutations).toEqual([]);
  });
});
