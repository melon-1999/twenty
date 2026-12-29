// @vitest-environment jsdom

import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import logCall from '../log-call.front-component';

const { queryMock, selection } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  selection: { objectNameSingular: 'person' },
}));

vi.mock('twenty-sdk/define', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  defineFrontComponent: (config: unknown) => config,
}));

vi.mock('twenty-sdk/front-component', () => ({
  closeSidePanel: vi.fn(),
  enqueueSnackbar: vi.fn(),
  useColorScheme: () => 'light',
  useRecordId: () => null,
  useSelectedObjectMetadata: () => ({
    nameSingular: selection.objectNameSingular,
  }),
  useSelectedRecordIds: () => ['record'],
  useTranslate: () => ({ locale: 'de-DE', t: (message: string) => message }),
  useUserId: () => 'user',
}));

vi.mock('../../utils/record-client', () => ({
  createRecordClient: () => ({ query: queryMock }),
}));

const buildPerson = (id: string, number: string, callingCode = '+49') => ({
  id,
  name: { firstName: id, lastName: 'Muster' },
  phones: { primaryPhoneNumber: number, primaryPhoneCallingCode: callingCode },
});

describe('log call', () => {
  let container: HTMLDivElement;
  let root: Root;

  const renderFor = async (
    objectNameSingular: string,
    results: Record<string, unknown>,
  ) => {
    const { component: LogCall } = logCall as unknown as {
      component: ComponentType;
    };

    selection.objectNameSingular = objectNameSingular;
    queryMock.mockImplementation(async (query: Record<string, unknown>) => {
      const [name] = Object.keys(query);

      return { [name]: results[name] };
    });
    await act(async () => root.render(<LogCall />));
  };
  const callLinks = () =>
    [...container.querySelectorAll('a')].map((link) =>
      link.getAttribute('href'),
    );

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    queryMock.mockReset();
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  });

  it.each([
    ['0171 / 234-567', '+49', 'tel:+49171234567'],
    ['171234567', '+49', 'tel:+49171234567'],
    ['+49 (0) 171 234567', '+49', 'tel:+49171234567'],
    ['0043 1 234567', '+49', 'tel:+431234567'],
    ['06 1234567', '+39', 'tel:+39061234567'],
    ['0171 234567', '', 'tel:0171234567'],
  ])('turns %s (%s) into %s', async (number, callingCode, expected) => {
    await renderFor('person', {
      person: buildPerson('Anna', number, callingCode),
    });

    expect(callLinks()).toEqual([expected]);
    expect(container.textContent).toContain('Call now');
    expect(container.textContent).toContain('Anna Muster');
  });

  it('shows no link without a number', async () => {
    await renderFor('person', { person: buildPerson('Anna', '') });

    expect(callLinks()).toEqual([]);
    expect(container.textContent).toContain('Outcome');
  });

  it('offers the people of a company that have a number', async () => {
    await renderFor('company', {
      people: {
        edges: [
          { node: buildPerson('Anna', '') },
          { node: buildPerson('Ben', '0301') },
        ],
      },
    });

    expect(callLinks()).toEqual(['tel:+49301']);
  });

  it('calls the contact person of a deal', async () => {
    await renderFor('opportunity', {
      opportunity: {
        companyId: 'company',
        pointOfContact: buildPerson('Anna', '0301'),
      },
    });

    expect(callLinks()).toEqual(['tel:+49301']);
  });

  it('falls back to the company when the contact person has no number', async () => {
    await renderFor('opportunity', {
      opportunity: {
        companyId: 'company',
        pointOfContact: buildPerson('Anna', ''),
      },
      people: { edges: [{ node: buildPerson('Ben', '0302') }] },
    });

    expect(callLinks()).toEqual(['tel:+49302']);
  });
});
