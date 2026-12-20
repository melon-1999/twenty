import { type EmailComposerContextRecord } from '@/activities/emails/recipients/types/EmailComposerContextRecord';
import { EmailTemplatePickerRowContent } from '@/activities/emails/templates/components/EmailTemplatePickerRowContent';
import { EMAIL_TEMPLATE_OBJECT_NAME_SINGULAR } from '@/activities/emails/templates/constants/EmailTemplateObjectNameSingular';
import { type EmailTemplate } from '@/activities/emails/templates/types/EmailTemplate';
import { type EmailTemplatePlaceholderValues } from '@/activities/emails/templates/types/EmailTemplatePlaceholderValues';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';

type EmailTemplatePickerRowProps = {
  contextRecord?: EmailComposerContextRecord | null;
  onTemplateSelect: (
    emailTemplate: EmailTemplate,
    placeholderValues: EmailTemplatePlaceholderValues,
  ) => void;
};

export const EmailTemplatePickerRow = ({
  contextRecord,
  onTemplateSelect,
}: EmailTemplatePickerRowProps) => {
  const { objectMetadataItems } = useObjectMetadataItems();

  const hasEmailTemplateObject = objectMetadataItems.some(
    (objectMetadataItem) =>
      objectMetadataItem.nameSingular === EMAIL_TEMPLATE_OBJECT_NAME_SINGULAR &&
      objectMetadataItem.isActive,
  );

  // The record hooks throw for an object the workspace does not have, so they
  // live in a child that only mounts once the object is known to exist.
  if (!hasEmailTemplateObject) {
    return null;
  }

  return (
    <EmailTemplatePickerRowContent
      contextRecord={contextRecord}
      onTemplateSelect={onTemplateSelect}
    />
  );
};
