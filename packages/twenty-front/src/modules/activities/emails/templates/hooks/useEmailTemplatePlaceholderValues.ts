import { type EmailComposerContextRecord } from '@/activities/emails/recipients/types/EmailComposerContextRecord';
import { type EmailTemplatePlaceholderValues } from '@/activities/emails/templates/types/EmailTemplatePlaceholderValues';
import { QUOTE_OBJECT_NAME_SINGULAR } from '@/activities/emails/templates/constants/QuoteObjectNameSingular';
import { type QuotePlaceholderSource } from '@/activities/emails/templates/types/QuotePlaceholderSource';
import { getQuotePlaceholderValues } from '@/activities/emails/templates/utils/getQuotePlaceholderValues';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { useFindOneRecord } from '@/object-record/hooks/useFindOneRecord';
import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { useLingui } from '@lingui/react/macro';
import {
  type RecordGqlFields,
  StandardObjectNameSingular,
} from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

const PERSON_GQL_FIELDS: RecordGqlFields = {
  id: true,
  name: { firstName: true, lastName: true },
  company: { id: true, name: true },
};

const OPPORTUNITY_GQL_FIELDS: RecordGqlFields = {
  id: true,
  name: true,
  company: { id: true, name: true },
  pointOfContact: PERSON_GQL_FIELDS,
};

const QUOTE_GQL_FIELDS: RecordGqlFields = {
  id: true,
  name: true,
  deliveryTime: true,
  validUntil: true,
  netTotal: { amountMicros: true, currencyCode: true },
  grossTotal: { amountMicros: true, currencyCode: true },
  opportunity: OPPORTUNITY_GQL_FIELDS,
};

export const useEmailTemplatePlaceholderValues = (
  contextRecord: EmailComposerContextRecord | null | undefined,
): {
  placeholderValues: EmailTemplatePlaceholderValues;
  loading: boolean;
} => {
  const { i18n } = useLingui();
  const { objectMetadataItems } = useObjectMetadataItems();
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

  const { record: contextOpportunity, loading: isOpportunityLoading } =
    useFindOneRecord({
      objectNameSingular: StandardObjectNameSingular.Opportunity,
      objectRecordId,
      recordGqlFields: OPPORTUNITY_GQL_FIELDS,
      skip: objectNameSingular !== StandardObjectNameSingular.Opportunity,
    });

  const quoteFieldNames = new Set(
    objectMetadataItems
      .find(({ nameSingular }) => nameSingular === QUOTE_OBJECT_NAME_SINGULAR)
      ?.fields.map(({ name }) => name),
  );
  const isQuoteContext =
    objectNameSingular === QUOTE_OBJECT_NAME_SINGULAR &&
    Object.keys(QUOTE_GQL_FIELDS).every((fieldName) =>
      quoteFieldNames.has(fieldName),
    );

  const { record: quote, loading: isQuoteLoading } = useFindOneRecord<
    ObjectRecord & QuotePlaceholderSource
  >({
    // useFindOneRecord throws for an object the workspace does not have, even when skipped
    objectNameSingular: isQuoteContext
      ? QUOTE_OBJECT_NAME_SINGULAR
      : StandardObjectNameSingular.Opportunity,
    objectRecordId,
    recordGqlFields: QUOTE_GQL_FIELDS,
    skip: !isQuoteContext,
  });

  const opportunity = contextOpportunity ?? quote?.opportunity;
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
      ...(isDefined(quote)
        ? getQuotePlaceholderValues(quote, i18n.locale)
        : {}),
    },
    loading:
      isPersonLoading ||
      isCompanyLoading ||
      isOpportunityLoading ||
      isQuoteLoading,
  };
};
