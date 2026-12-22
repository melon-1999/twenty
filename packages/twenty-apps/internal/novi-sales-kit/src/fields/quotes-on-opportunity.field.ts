import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { QUOTE_UNIVERSAL_IDENTIFIER } from '../objects/quote.object';
import {
  OPPORTUNITY_ON_QUOTE_ID,
  QUOTES_ON_OPPORTUNITY_ID,
} from './opportunity-on-quote.field';

export default defineField({
  universalIdentifier: QUOTES_ON_OPPORTUNITY_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'quotes',
  label: 'Quotes',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: QUOTE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITY_ON_QUOTE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
