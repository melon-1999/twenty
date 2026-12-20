import { type MetadataClient, type MetadataObject } from './metadata-client';

const LOCALE = 'de-DE';

// Twenty's German catalog keeps the English word; German sales teams say
// "Deal". Keyed by the label Twenty ships.
const GERMAN_LABEL_BY_DEFAULT_LABEL: Record<string, string> = {
  Opportunity: 'Deal',
  Opportunities: 'Deals',
};

type Translation = { property: string; value: string };
type TranslationFilter = { objectMetadataId: string } | { fieldMetadataId: string };

const fetchTranslations = async (
  client: MetadataClient,
  filter: TranslationFilter,
): Promise<Translation[]> => {
  const result = await client.query({
    metadataTranslations: {
      __args: { input: { ...filter, locale: LOCALE } },
      property: true,
      value: true,
      recordId: true,
    },
  });

  return (result.metadataTranslations as Translation[] | undefined) ?? [];
};

const hasTranslation = (
  translations: Translation[],
  property: string,
  value: string,
): boolean =>
  translations.some(
    (translation) =>
      translation.property === property && translation.value === value,
  );

export const setupDealLabels = async (
  client: MetadataClient,
  objects: MetadataObject[],
): Promise<void> => {
  const opportunity = objects.find(
    (object) => object.nameSingular === 'opportunity',
  );

  if (!opportunity) {
    return;
  }

  const objectTranslations = await fetchTranslations(client, {
    objectMetadataId: opportunity.id,
  });

  if (
    !hasTranslation(objectTranslations, 'labelSingular', 'Deal') ||
    !hasTranslation(objectTranslations, 'labelPlural', 'Deals')
  ) {
    await client.mutation({
      updateOneObject: {
        __args: {
          input: {
            id: opportunity.id,
            update: {
              translations: [
                { locale: LOCALE, property: 'labelSingular', value: 'Deal' },
                { locale: LOCALE, property: 'labelPlural', value: 'Deals' },
              ],
            },
          },
        },
        id: true,
      },
    });
  }

  const fields = objects.flatMap((object) => object.fieldsList ?? []);

  for (const field of fields) {
    const germanLabel = GERMAN_LABEL_BY_DEFAULT_LABEL[field.label];

    if (!germanLabel) {
      continue;
    }

    const fieldTranslations = await fetchTranslations(client, {
      fieldMetadataId: field.id,
    });

    if (hasTranslation(fieldTranslations, 'label', germanLabel)) {
      continue;
    }

    await client.mutation({
      updateOneField: {
        __args: {
          input: {
            id: field.id,
            update: {
              translations: [
                { locale: LOCALE, property: 'label', value: germanLabel },
              ],
            },
          },
        },
        id: true,
      },
    });
  }
};
