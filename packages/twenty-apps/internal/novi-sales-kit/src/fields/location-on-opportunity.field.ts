import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { COMPANY_LOCATION_UNIVERSAL_IDENTIFIER } from '../objects/company-location.object';

export const LOCATION_ON_OPPORTUNITY_ID =
  '7516c61c-e104-4da7-8079-3d3488eca628';
export const OPPORTUNITIES_ON_COMPANY_LOCATION_ID =
  'bec6104b-07ba-4e6a-8cc8-9a2dd6d6f84e';

export default defineField({
  universalIdentifier: LOCATION_ON_OPPORTUNITY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'location',
  label: 'Location',
  icon: 'IconMapPin',
  relationTargetObjectMetadataUniversalIdentifier:
    COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    OPPORTUNITIES_ON_COMPANY_LOCATION_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'locationId',
  },
});
