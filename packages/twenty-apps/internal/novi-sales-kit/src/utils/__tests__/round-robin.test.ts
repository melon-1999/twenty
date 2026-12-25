import { describe, expect, it, vi } from 'vitest';
import { assignNextOwner } from '../round-robin';
import { createInMemoryRecordClient } from './create-in-memory-record-client';

const mocks = vi.hoisted(() => ({ client: undefined as unknown }));

vi.mock('../record-client', () => ({
  createApplicationRecordClient: () => mocks.client,
}));

const setUp = (memberIds: string[]) => {
  const memory = createInMemoryRecordClient({
    rotationMembers: memberIds.map((memberId, index) => ({
      id: `rotation-${memberId}`,
      memberId,
      isActive: true,
      forLeads: true,
      leadsAssigned: index === 0 ? null : 0,
      lastLeadAssignedAt: null,
      createdAt: `2026-01-0${index + 1}T00:00:00.000Z`,
    })),
  });

  mocks.client = memory.client;

  return memory;
};

describe('assignNextOwner', () => {
  it('gives records that arrive together to different members', async () => {
    const { client, store } = setUp(['anna', 'ben', 'cem']);

    const owners = await Promise.all(
      [1, 2, 3].map((second) =>
        assignNextOwner(client, 'LEAD', new Date(second * 1000)),
      ),
    );

    expect([...owners].sort()).toEqual(['anna', 'ben', 'cem']);
    expect(store.rotationMembers.map((member) => member.leadsAssigned)).toEqual(
      [1, 1, 1],
    );
  });

  it('still names an owner when every attempt loses', async () => {
    const { client, store, hooks } = setUp(['anna']);

    hooks.beforeMutation = () => {
      const [member] = store.rotationMembers;

      member.leadsAssigned = Number(member.leadsAssigned ?? 0) + 1;
    };

    expect(await assignNextOwner(client, 'LEAD', new Date())).toBe('anna');
  });

  it('returns nobody when the rotation is empty', async () => {
    const { client } = setUp([]);

    expect(await assignNextOwner(client, 'LEAD', new Date())).toBeUndefined();
  });
});
