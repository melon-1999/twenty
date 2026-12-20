import { defineView, ViewType } from 'twenty-sdk/define';
import { OWNER_ON_SALES_GOAL_ID } from '../fields/owner-on-sales-goal.field';
import {
  SALES_GOAL_ACHIEVED_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
  SALES_GOAL_END_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  SALES_GOAL_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  SALES_GOAL_PROGRESS_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
  SALES_GOAL_START_DATE_FIELD_UNIVERSAL_IDENTIFIER,
  SALES_GOAL_TARGET_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
  SALES_GOAL_UNIVERSAL_IDENTIFIER,
} from '../objects/sales-goal.object';

export default defineView({
  universalIdentifier: 'e9542852-0a8c-4761-8e65-e0c7d5554019',
  name: 'All Sales goals',
  objectUniversalIdentifier: SALES_GOAL_UNIVERSAL_IDENTIFIER,
  type: ViewType.TABLE,
  icon: 'IconList',
  position: 0,
  fields: [
    {
      universalIdentifier: 'a75cd368-61fd-423a-b8e9-d383dd5a2389',
      fieldMetadataUniversalIdentifier:
        SALES_GOAL_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: '3d4a7cbe-96a4-4d08-93c7-c152d844e1e8',
      fieldMetadataUniversalIdentifier: OWNER_ON_SALES_GOAL_ID,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: 'd1a5bbde-2cf2-47a4-9b33-9c79d48fe6a8',
      fieldMetadataUniversalIdentifier:
        SALES_GOAL_START_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: 'a3576049-df60-493b-b538-72f3bd173ba3',
      fieldMetadataUniversalIdentifier:
        SALES_GOAL_END_DATE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 130,
    },
    {
      universalIdentifier: '25f421ac-a8e3-4263-8005-ae47c8414d9c',
      fieldMetadataUniversalIdentifier:
        SALES_GOAL_TARGET_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '51fdd373-f3b5-4a70-92cd-b560bf65d9ef',
      fieldMetadataUniversalIdentifier:
        SALES_GOAL_ACHIEVED_AMOUNT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '7d4c0f17-0c28-4f2f-b1ae-5b2ddf376cfb',
      fieldMetadataUniversalIdentifier:
        SALES_GOAL_PROGRESS_PERCENT_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 120,
    },
  ],
});
