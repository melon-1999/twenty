import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { COMPANY_LOCATION_UNIVERSAL_IDENTIFIER } from '../objects/company-location.object';
import {
  LOCATION_ON_OPPORTUNITY_ID,
  OPPORTUNITIES_ON_COMPANY_LOCATION_ID,
} from './location-on-opportunity.field';

export default defineField({
  universalIdentifier: OPPORTUNITIES_ON_COMPANY_LOCATION_ID,
  objectUniversalIdentifier: COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'opportunities',
  label: 'Opportunities',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: LOCATION_ON_OPPORTUNITY_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
