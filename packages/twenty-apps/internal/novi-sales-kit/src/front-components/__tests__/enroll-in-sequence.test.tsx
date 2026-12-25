// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { matches } from '../../utils/__tests__/create-sequence-workspace';
import enrollInSequence from '../enroll-in-sequence.front-component';

const { queryMock, mutationMock, useUserIdMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  mutationMock: vi.fn(),
  useUserIdMock: vi.fn(),
}));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  enqueueSnackbar: vi.fn(),
  useColorScheme: () => 'light',
  useSelectedRecordIds: () => ['person'],
  useSelectedRecordsFilter: () => null,
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
  useUserId: useUserIdMock,
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ query: queryMock, mutation: mutationMock }),
}));

const RECORDS: Record<string, Record<string, unknown>[]> = {
  sequences: [
    { id: 'sequence', name: 'Kaltakquise', isActive: true, isTemplate: false },
  ],
  workspaceMembers: [
    {
      id: 'colleague',
      userId: 'other-user',
      name: { firstName: 'Ben', lastName: 'Colleague' },
    },
    {
      id: 'me',
      userId: 'user',
      name: { firstName: 'Mia', lastName: 'Myself' },
    },
  ],
  people: [
    {
      id: 'person',
      name: { firstName: 'Anna', lastName: 'Berg' },
      emails: { primaryEmail: 'anna@example.com' },
    },
  ],
  sequenceEnrollments: [],
};

describe('enroll in sequence', () => {
  let container: HTMLDivElement;
  let root: Root;

  const enrollButton = () => container.querySelector('button');
  const renderAs = async (userId: string | null) => {
    const { component: EnrollInSequence } = enrollInSequence as unknown as {
      component: ComponentType;
    };

    useUserIdMock.mockReturnValue(userId);
    await act(async () => root.render(<EnrollInSequence />));
  };

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    mutationMock.mockReset().mockResolvedValue({});
    queryMock.mockImplementation(
      async (
        selection: Record<
          string,
          { __args: { filter?: Record<string, unknown> } }
        >,
      ) => {
        const [[name, { __args: args }]] = Object.entries(selection);

        return {
          [name]: {
            edges: RECORDS[name]
              .filter((record) => matches(record, args.filter ?? {}))
              .map((node) => ({ node })),
            pageInfo: { hasNextPage: false },
          },
        };
      },
    );
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('should only send from the mailbox of the current member', async () => {
    await renderAs('user');

    expect(container.querySelectorAll('select')).toHaveLength(1);
    expect(container.textContent).toContain('Mia Myself');
    expect(container.textContent).not.toContain('Ben Colleague');

    await act(async () => enrollButton()?.click());

    expect(mutationMock).toHaveBeenCalledTimes(1);
    expect(
      mutationMock.mock.calls[0][0].createSequenceEnrollments.__args.data,
    ).toEqual([
      expect.objectContaining({ personId: 'person', senderId: 'me' }),
    ]);
  });

  it.each([null, 'unknown-user'])(
    'should not fall back to another member for user %s',
    async (userId) => {
      await renderAs(userId);

      expect(enrollButton()?.disabled).toBe(true);
      expect(container.textContent).toContain(
        'The people could not be enrolled',
      );
    },
  );
});
