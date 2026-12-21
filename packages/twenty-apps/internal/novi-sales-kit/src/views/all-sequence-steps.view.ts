import { defineView, ViewType } from 'twenty-sdk/define';
import {
  SEQUENCE_ON_SEQUENCE_STEP_ID,
} from '../fields/sequence-on-sequence-step.field';
import {
  SEQUENCE_STEP_DELAY_DAYS_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_STEP_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_STEP_POSITION_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_STEP_REPLY_IN_THREAD_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_STEP_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_STEP_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
  SEQUENCE_STEP_UNIVERSAL_IDENTIFIER,
} from '../objects/sequence-step.object';

export default defineView({
  universalIdentifier: '3673b13a-be23-4453-86f9-f6871a42509e',
  name: 'All Sequence steps',
  objectUniversalIdentifier: SEQUENCE_STEP_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: 'e36a780c-5686-426c-98e6-b41887680b2e',
      fieldMetadataUniversalIdentifier: SEQUENCE_STEP_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: '6d0605a3-c5e9-46f0-8bc8-40c5909f0385',
      fieldMetadataUniversalIdentifier: SEQUENCE_ON_SEQUENCE_STEP_ID,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: '46a93544-7bdd-4883-a266-245a321fb420',
      fieldMetadataUniversalIdentifier: SEQUENCE_STEP_POSITION_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 100,
    },
    {
      universalIdentifier: 'dea9149c-66dc-4a20-91af-5d48b9929e75',
      fieldMetadataUniversalIdentifier: SEQUENCE_STEP_DELAY_DAYS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '013e7f42-a1e7-408b-ad3c-e240cdf0e123',
      fieldMetadataUniversalIdentifier: SEQUENCE_STEP_SUBJECT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 260,
    },
    {
      universalIdentifier: '558d3088-85d6-44ef-8410-9f9181dcd633',
      fieldMetadataUniversalIdentifier: SEQUENCE_STEP_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 120,
    },
    {
      universalIdentifier: '68f156b9-e476-4e09-8bda-ba0dd6714237',
      fieldMetadataUniversalIdentifier: SEQUENCE_STEP_REPLY_IN_THREAD_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 140,
    },
  ],
});
