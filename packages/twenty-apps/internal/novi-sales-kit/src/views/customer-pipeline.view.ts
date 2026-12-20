import {
  defineView,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
} from 'twenty-sdk/define';
import {
  CUSTOMER_STAGE_OPTIONS,
  OPPORTUNITY_CUSTOMER_STAGE_FIELD_ID,
} from '../fields/opportunity-customer-stage.field';

const { opportunity } = STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS;

const GROUP_IDS = [
  '2c0ee57b-2611-413b-8671-2e50d38c3b0c',
  'a78f1f6b-aa38-4256-9e82-9843a9ba4ca6',
  '0334f741-fafd-413c-8de7-d760c15317b8',
  'd196910e-6abf-4b17-839c-46e0079f3925',
  'ef68ea79-493d-4262-b160-dfe3ff7b94b5',
];

export default defineView({
  universalIdentifier: '8d4bd485-6eb8-4747-9abd-37e9b1c38beb',
  name: 'Customer pipeline',
  objectUniversalIdentifier: opportunity.universalIdentifier,
  type: ViewType.KANBAN,
  icon: 'IconLayoutKanban',
  position: 12,
  mainGroupByFieldMetadataUniversalIdentifier:
    OPPORTUNITY_CUSTOMER_STAGE_FIELD_ID,
  fields: [
    {
      universalIdentifier: '48d93e86-fb25-4093-85b9-09e11c1d6efc',
      fieldMetadataUniversalIdentifier: opportunity.fields.name.universalIdentifier,
      position: 0,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'b52c5218-c3a6-44d1-ba44-4456e9190681',
      fieldMetadataUniversalIdentifier: OPPORTUNITY_CUSTOMER_STAGE_FIELD_ID,
      position: 1,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '61589e8d-b72b-4b24-a825-10e4a177ffe5',
      fieldMetadataUniversalIdentifier: opportunity.fields.company.universalIdentifier,
      position: 2,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'e82e4d7b-f900-4d69-ae6a-0886c90768dd',
      fieldMetadataUniversalIdentifier: opportunity.fields.amount.universalIdentifier,
      position: 3,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '9c21f140-4b80-4dee-a3ce-88be8df1da67',
      fieldMetadataUniversalIdentifier: opportunity.fields.owner.universalIdentifier,
      position: 4,
      isVisible: true,
      size: 160,
    },
  ],
  // Deals won before the kit was installed have no customer stage yet; the
  // empty column keeps them visible so they can be dragged into place.
  groups: [
    {
      universalIdentifier: 'a2a1fb12-2eef-4595-918b-7deaf96cc42f',
      fieldValue: '',
      position: 0,
      isVisible: true,
    },
    ...CUSTOMER_STAGE_OPTIONS.map((option, index) => ({
      universalIdentifier: GROUP_IDS[index],
      fieldValue: option.value,
      position: index + 1,
      isVisible: true,
    })),
  ],
  // The second pipeline only holds won deals; open ones stay in the sales
  // pipeline grouped by the standard stage field.
  filters: [
    {
      universalIdentifier: '207cb518-58bb-408f-9135-21c0196ac9bb',
      fieldMetadataUniversalIdentifier:
        opportunity.fields.stage.universalIdentifier,
      operand: ViewFilterOperand.IS,
      value: ['CUSTOMER'],
    },
  ],
});
