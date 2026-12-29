import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { COMPANY_LOCATION_UNIVERSAL_IDENTIFIER } from '../objects/company-location.object';
import {
  COMPANY_ON_COMPANY_LOCATION_ID,
  LOCATIONS_ON_COMPANY_ID,
} from './company-on-company-location.field';

export default defineField({
  universalIdentifier: LOCATIONS_ON_COMPANY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'locations',
  label: 'Locations',
  icon: 'IconMapPin',
  relationTargetObjectMetadataUniversalIdentifier:
    COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier:
    COMPANY_ON_COMPANY_LOCATION_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
