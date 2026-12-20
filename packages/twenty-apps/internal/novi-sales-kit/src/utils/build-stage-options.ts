import { GERMAN_STAGE_LABEL_BY_DEFAULT_LABEL } from './opportunity-stages';

export type StageOption = {
  id?: string;
  value: string;
  label: string;
  color: string;
  position: number;
};

// Values stay as Twenty ships them because workflows, views and the kit's
// own logic filter on them; only the labels turn German.
export const buildStageOptions = (
  currentOptions: StageOption[],
): StageOption[] | undefined => {
  const nextOptions = currentOptions.map((option) => ({
    ...option,
    label: GERMAN_STAGE_LABEL_BY_DEFAULT_LABEL[option.label] ?? option.label,
  }));
  const hasChanged = nextOptions.some(
    (option, index) => option.label !== currentOptions[index].label,
  );

  return hasChanged ? nextOptions : undefined;
};
