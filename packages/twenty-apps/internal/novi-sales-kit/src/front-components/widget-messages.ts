// The translation extractor only reads front component entry files, so texts
// shared between them carry both languages here.
const isGerman = (locale: string): boolean => locale.startsWith('de');

type TruncatedRecordKind = 'deals' | 'activities';

export const buildTruncationMessage = ({
  locale,
  kind,
  loadedCount,
}: {
  locale: string;
  kind: TruncatedRecordKind;
  loadedCount: number;
}): string => {
  const count = loadedCount.toLocaleString(locale);

  if (isGerman(locale)) {
    return `Unvollständig: Es wurden nur ${count} ${
      kind === 'deals' ? 'Deals' : 'Aktivitäten'
    } geladen, es gibt aber mehr. Die angezeigten Werte sind nicht vollständig.`;
  }

  return `Incomplete: only ${count} ${kind} were loaded, but there are more. The values shown are not complete.`;
};

export const buildCloseFailureMessage = ({
  locale,
  succeededCount,
  failedCount,
}: {
  locale: string;
  succeededCount: number;
  failedCount: number;
}): string => {
  const totalCount = succeededCount + failedCount;

  return isGerman(locale)
    ? `${succeededCount} von ${totalCount} Deals geändert, ${failedCount} fehlgeschlagen`
    : `${succeededCount} of ${totalCount} deals updated, ${failedCount} failed`;
};
