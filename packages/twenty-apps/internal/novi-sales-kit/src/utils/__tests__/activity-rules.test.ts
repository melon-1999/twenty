import { type ObjectRecordEvent } from 'twenty-sdk/define';
import { type DatabaseEventBatchPayload } from 'twenty-sdk/logic-function';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enforceActivityRules, findUnknownFieldNames } from '../activity-rules';

const { queryMock, mutationMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  mutationMock: vi.fn(),
}));

vi.mock('../record-client', () => ({
  createRecordClient: () => ({ query: queryMock, mutation: mutationMock }),
}));

const TYPO_HINT = 'Unbekannte Felder in der Aktivitäts-Regel: Prioritt';

const DONE_EVENT = {
  events: [
    {
      recordId: 'task',
      properties: { before: { status: 'TODO' }, after: { status: 'DONE' } },
    },
  ],
} as unknown as DatabaseEventBatchPayload<ObjectRecordEvent<object>>;

const mockTask = (
  requiredFields: string,
  outcome: string | null,
  missingFields: string | null = null,
) =>
  queryMock.mockImplementation(async (selection: Record<string, unknown>) =>
    'activityRules' in selection
      ? {
          activityRules: {
            edges: [{ node: { activityType: 'CALL', requiredFields } }],
          },
        }
      : {
          task: {
            id: 'task',
            status: 'DONE',
            activityType: 'CALL',
            outcome,
            missingFields,
          },
        },
  );

describe('activity rules', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('finds the names no task field goes by', () => {
    expect(
      findUnknownFieldNames('Ergebnis, ERGEBNIS; Ergebniss\nErgebniss, Notiz'),
    ).toEqual(['Ergebniss']);
    expect(findUnknownFieldNames('')).toEqual([]);
  });

  it('names a typo in the rule on the reopened task and in the log', async () => {
    mockTask('Ergebnis, Prioritt', null);

    await enforceActivityRules(DONE_EVENT);

    expect(mutationMock).toHaveBeenCalledWith({
      updateTask: {
        __args: {
          id: 'task',
          data: {
            status: 'TODO',
            missingFields:
              'Zum Erledigen fehlt: Ergebnis. Unbekannte Felder in der Aktivitäts-Regel: Prioritt',
          },
        },
        id: true,
      },
    });
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('CALL names unknown fields: Prioritt'),
    );
  });

  it('hints at a typo alone without reopening the task', async () => {
    mockTask('Ergebnis, Prioritt', 'REACHED');

    await enforceActivityRules(DONE_EVENT);

    expect(mutationMock).toHaveBeenCalledExactlyOnceWith({
      updateTask: {
        __args: { id: 'task', data: { missingFields: TYPO_HINT } },
        id: true,
      },
    });
  });

  it('clears the hint once nothing is missing or misspelled', async () => {
    mockTask('Ergebnis', 'REACHED', TYPO_HINT);

    await enforceActivityRules(DONE_EVENT);

    expect(mutationMock).toHaveBeenCalledExactlyOnceWith({
      updateTask: {
        __args: { id: 'task', data: { missingFields: null } },
        id: true,
      },
    });
  });

  it('does not write a hint that is already there', async () => {
    mockTask('Ergebnis, Prioritt', 'REACHED', TYPO_HINT);

    await enforceActivityRules(DONE_EVENT);

    expect(mutationMock).not.toHaveBeenCalled();
  });
});
