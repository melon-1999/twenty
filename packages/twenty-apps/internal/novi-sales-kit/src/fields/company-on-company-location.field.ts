import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { COMPANY_LOCATION_UNIVERSAL_IDENTIFIER } from '../objects/company-location.object';

export const COMPANY_ON_COMPANY_LOCATION_ID =
  'd2577f4c-7708-4734-9351-19c371992259';
export const LOCATIONS_ON_COMPANY_ID = '08d6188e-1727-4224-a31c-99a8db75a154';

export default defineField({
  universalIdentifier: COMPANY_ON_COMPANY_LOCATION_ID,
  objectUniversalIdentifier: COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'company',
  label: 'Company',
  icon: 'IconBuildingSkyscraper',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: LOCATIONS_ON_COMPANY_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.CASCADE,
    joinColumnName: 'companyId',
  },
});
