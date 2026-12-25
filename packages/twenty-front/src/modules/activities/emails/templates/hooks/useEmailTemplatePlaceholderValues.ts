import { type EmailComposerContextRecord } from '@/activities/emails/recipients/types/EmailComposerContextRecord';
import { type EmailTemplatePlaceholderValues } from '@/activities/emails/templates/types/EmailTemplatePlaceholderValues';
import { useFindOneRecord } from '@/object-record/hooks/useFindOneRecord';
import {
  type RecordGqlFields,
  StandardObjectNameSingular,
} from 'twenty-shared/types';

const PERSON_GQL_FIELDS: RecordGqlFields = {
  id: true,
  name: { firstName: true, lastName: true },
  company: { id: true, name: true },
};

export const useEmailTemplatePlaceholderValues = (
  contextRecord: EmailComposerContextRecord | null | undefined,
): {
  placeholderValues: EmailTemplatePlaceholderValues;
  loading: boolean;
} => {
  const objectNameSingular = contextRecord?.objectNameSingular;
  const objectRecordId = contextRecord?.recordId ?? '';

  const { record: person, loading: isPersonLoading } = useFindOneRecord({
    objectNameSingular: StandardObjectNameSingular.Person,
    objectRecordId,
    recordGqlFields: PERSON_GQL_FIELDS,
    skip: objectNameSingular !== StandardObjectNameSingular.Person,
  });

  const { record: company, loading: isCompanyLoading } = useFindOneRecord({
    objectNameSingular: StandardObjectNameSingular.Company,
    objectRecordId,
    recordGqlFields: { id: true, name: true },
    skip: objectNameSingular !== StandardObjectNameSingular.Company,
  });

  const { record: opportunity, loading: isOpportunityLoading } =
    useFindOneRecord({
      objectNameSingular: StandardObjectNameSingular.Opportunity,
      objectRecordId,
      recordGqlFields: {
        id: true,
        name: true,
        company: { id: true, name: true },
        pointOfContact: PERSON_GQL_FIELDS,
      },
      skip: objectNameSingular !== StandardObjectNameSingular.Opportunity,
    });

  const contact = person ?? opportunity?.pointOfContact;

  return {
    placeholderValues: {
      firstName: contact?.name?.firstName ?? '',
      lastName: contact?.name?.lastName ?? '',
      companyName:
        company?.name ??
        opportunity?.company?.name ??
        contact?.company?.name ??
        '',
      opportunityName: opportunity?.name ?? '',
    },
    loading: isPersonLoading || isCompanyLoading || isOpportunityLoading,
  };
};
