import { ComposerFieldRow } from '@/activities/components/ComposerFieldRow';
import { type EmailComposerContextRecord } from '@/activities/emails/recipients/types/EmailComposerContextRecord';
import { EMAIL_TEMPLATE_OBJECT_NAME_SINGULAR } from '@/activities/emails/templates/constants/EmailTemplateObjectNameSingular';
import { useEmailTemplatePlaceholderValues } from '@/activities/emails/templates/hooks/useEmailTemplatePlaceholderValues';
import { type EmailTemplate } from '@/activities/emails/templates/types/EmailTemplate';
import { type EmailTemplatePlaceholderValues } from '@/activities/emails/templates/types/EmailTemplatePlaceholderValues';
import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { Select } from '@/ui/input/components/Select';
import { useLingui } from '@lingui/react/macro';
import { useState } from 'react';
import { isDefined } from 'twenty-shared/utils';

type EmailTemplatePickerRowContentProps = {
  contextRecord?: EmailComposerContextRecord | null;
  onTemplateSelect: (
    emailTemplate: EmailTemplate,
    placeholderValues: EmailTemplatePlaceholderValues,
  ) => void;
};

export const EmailTemplatePickerRowContent = ({
  contextRecord,
  onTemplateSelect,
}: EmailTemplatePickerRowContentProps) => {
  const { t } = useLingui();
  const [selectedEmailTemplateId, setSelectedEmailTemplateId] = useState<
    string | null
  >(null);
  const { placeholderValues, loading: arePlaceholderValuesLoading } =
    useEmailTemplatePlaceholderValues(contextRecord);

  const { records: emailTemplates } = useFindManyRecords<EmailTemplate>({
    objectNameSingular: EMAIL_TEMPLATE_OBJECT_NAME_SINGULAR,
    recordGqlFields: { id: true, name: true, subject: true, body: true },
    orderBy: [{ name: 'AscNullsLast' }],
  });

  if (emailTemplates.length === 0) {
    return null;
  }

  const handleChange = (emailTemplateId: string | null) => {
    setSelectedEmailTemplateId(emailTemplateId);

    const emailTemplate = emailTemplates.find(
      ({ id }) => id === emailTemplateId,
    );

    if (isDefined(emailTemplate)) {
      onTemplateSelect(emailTemplate, placeholderValues);
    }
  };

  return (
    <ComposerFieldRow label={t`Template`}>
      <Select<string | null>
        dropdownId="email-composer-template"
        fullWidth
        variant="transparent"
        disabled={arePlaceholderValuesLoading}
        value={selectedEmailTemplateId}
        emptyOption={{ value: null, label: t`No template` }}
        options={emailTemplates.map(({ id, name }) => ({
          value: id,
          label: name,
        }))}
        onChange={handleChange}
      />
    </ComposerFieldRow>
  );
};
