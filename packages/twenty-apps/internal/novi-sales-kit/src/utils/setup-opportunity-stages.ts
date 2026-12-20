import { buildStageOptions, type StageOption } from './build-stage-options';
import { type MetadataClient, type MetadataObject } from './metadata-client';

export const setupOpportunityStages = async (
  client: MetadataClient,
  objects: MetadataObject[],
): Promise<void> => {
  const stageField = objects
    .find((object) => object.nameSingular === 'opportunity')
    ?.fieldsList?.find((field) => field.name === 'stage');

  if (!stageField || !Array.isArray(stageField.options)) {
    return;
  }

  const options = buildStageOptions(stageField.options as StageOption[]);

  if (!options) {
    return;
  }

  await client.mutation({
    updateOneField: {
      __args: { input: { id: stageField.id, update: { options } } },
      id: true,
    },
  });
};
