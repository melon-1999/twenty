import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { buildScoreRatingOptions } from '../utils/scoring';

export const OPPORTUNITY_SCORE_RATING_FIELD_ID =
  'b43d99ce-9a93-4368-acb6-1f0f82d97f51';

export default defineField({
  universalIdentifier: OPPORTUNITY_SCORE_RATING_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'scoreRating',
  label: 'Rating',
  icon: 'IconTemperature',
  description: 'Set automatically: hot from 70, warm from 40',
  isNullable: true,
  options: buildScoreRatingOptions([
    '786a6749-d36c-4f15-8437-b25aad909b0e',
    'c80f815f-2c75-4ebb-8405-82d3c8275c0e',
    '1ee43331-36ae-41b9-bf52-00bcea5a92f6',
  ]),
});
