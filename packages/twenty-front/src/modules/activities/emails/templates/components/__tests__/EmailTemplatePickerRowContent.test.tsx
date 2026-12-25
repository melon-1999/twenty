import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';

import { EmailTemplatePickerRowContent } from '@/activities/emails/templates/components/EmailTemplatePickerRowContent';

const EMAIL_TEMPLATE = {
  __typename: 'EmailTemplate',
  id: 'template-id',
  name: 'Follow-up',
  subject: 'Hello',
  body: 'Hello {{firstName}}',
};

const mockUseFindOneRecord = jest.fn();

jest.mock('@/object-record/hooks/useFindOneRecord', () => ({
  useFindOneRecord: (args: unknown) => mockUseFindOneRecord(args),
}));
jest.mock('@/object-record/hooks/useFindManyRecords', () => ({
  useFindManyRecords: () => ({ records: [EMAIL_TEMPLATE] }),
}));

const mockPersonQuery = (personQuery: { record?: object; loading: boolean }) =>
  mockUseFindOneRecord.mockImplementation(({ skip }: { skip: boolean }) =>
    skip ? { record: undefined, loading: false } : personQuery,
  );

const buildPicker = (onTemplateSelect: jest.Mock) => (
  <I18nProvider i18n={i18n}>
    <EmailTemplatePickerRowContent
      contextRecord={{ objectNameSingular: 'person', recordId: 'person-id' }}
      onTemplateSelect={onTemplateSelect}
    />
  </I18nProvider>
);

const renderPicker = (onTemplateSelect: jest.Mock) => {
  const store = createStore();

  return render(buildPicker(onTemplateSelect), {
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });
};

describe('EmailTemplatePickerRowContent', () => {
  it('should apply a template only once the contact has loaded', async () => {
    const user = userEvent.setup();
    const onTemplateSelect = jest.fn();

    mockPersonQuery({ loading: true });

    const { rerender } = renderPicker(onTemplateSelect);

    await user.click(screen.getByText('No template'));

    expect(screen.queryByText('Follow-up')).not.toBeInTheDocument();

    mockPersonQuery({
      loading: false,
      record: {
        id: 'person-id',
        name: { firstName: 'Erika', lastName: 'Muster' },
        company: { id: 'company-id', name: 'Testbau GmbH' },
      },
    });
    rerender(buildPicker(onTemplateSelect));

    await user.click(screen.getByText('No template'));
    await user.click(await screen.findByText('Follow-up'));

    expect(onTemplateSelect).toHaveBeenCalledTimes(1);
    expect(onTemplateSelect).toHaveBeenCalledWith(EMAIL_TEMPLATE, {
      firstName: 'Erika',
      lastName: 'Muster',
      companyName: 'Testbau GmbH',
      opportunityName: '',
    });
  });
});
