import { describe, expect, it, vi } from 'vitest';
import { unlinkThreadFromDeal } from '../sales-inbox-data';

const { mutationMock } = vi.hoisted(() => ({
  mutationMock: vi.fn(async () => ({})),
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ mutation: mutationMock }),
}));

vi.mock('../../utils/metadata-client', () => ({
  createMetadataClient: vi.fn(),
}));

describe('unlinkThreadFromDeal', () => {
  it('deletes only the links between this thread and this deal', async () => {
    await unlinkThreadFromDeal('thread', 'deal');

    expect(mutationMock).toHaveBeenCalledWith({
      deleteMessageThreadTargets: {
        __args: {
          filter: {
            and: [
              { messageThreadId: { eq: 'thread' } },
              { targetOpportunityId: { eq: 'deal' } },
            ],
          },
        },
        id: true,
      },
    });
  });
});
