import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { renderHook } from '@testing-library/react';
import { type ReactNode } from 'react';

import { useEmailTemplatePlaceholderValues } from '@/activities/emails/templates/hooks/useEmailTemplatePlaceholderValues';

const QUOTE_FIELD_NAMES = [
  'id',
  'name',
  'deliveryTime',
  'validUntil',
  'netTotal',
  'grossTotal',
  'opportunity',
];

const QUOTE = {
  id: 'quote-id',
  name: 'A26-1102',
  deliveryTime: '4 weeks',
  opportunity: {
    id: 'opportunity-id',
    name: 'New beds',
    company: { id: 'company-id', name: 'Testbau GmbH' },
    pointOfContact: {
      id: 'person-id',
      name: { firstName: 'Erika', lastName: 'Muster' },
    },
  },
};

let mockQuoteFieldNames: string[] = [];

jest.mock('@/object-metadata/hooks/useObjectMetadataItems', () => ({
  useObjectMetadataItems: () => ({
    objectMetadataItems: [
      {
        nameSingular: 'quote',
        fields: mockQuoteFieldNames.map((name) => ({ name })),
      },
    ],
  }),
}));

jest.mock('@/object-record/hooks/useFindOneRecord', () => ({
  useFindOneRecord: ({
    objectNameSingular,
    skip,
  }: {
    objectNameSingular: string;
    skip: boolean;
  }) => ({
    record: !skip && objectNameSingular === 'quote' ? QUOTE : undefined,
    loading: false,
  }),
}));

const renderQuotePlaceholderValues = () =>
  renderHook(
    () =>
      useEmailTemplatePlaceholderValues({
        objectNameSingular: 'quote',
        recordId: 'quote-id',
      }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <I18nProvider i18n={i18n}>{children}</I18nProvider>
      ),
    },
  ).result.current.placeholderValues;

describe('useEmailTemplatePlaceholderValues', () => {
  it('should resolve the quote together with its deal and contact', () => {
    mockQuoteFieldNames = QUOTE_FIELD_NAMES;

    expect(renderQuotePlaceholderValues()).toEqual({
      firstName: 'Erika',
      lastName: 'Muster',
      companyName: 'Testbau GmbH',
      opportunityName: 'New beds',
      quoteNumber: 'A26-1102',
      deliveryTime: '4 weeks',
      netTotal: '',
      grossTotal: '',
      validUntil: '',
    });
  });

  it('should ignore an unrelated object that is also named quote', () => {
    mockQuoteFieldNames = ['id', 'name'];

    expect(renderQuotePlaceholderValues()).toEqual({
      firstName: '',
      lastName: '',
      companyName: '',
      opportunityName: '',
    });
  });
});
