import { defineField, FieldType, RelationType } from 'twenty-sdk/define';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead.object';
import { WEB_FORM_UNIVERSAL_IDENTIFIER } from '../objects/web-form.object';
import {
  LEADS_ON_WEB_FORM_ID,
  WEB_FORM_ON_LEAD_ID,
} from './web-form-on-lead.field';

export default defineField({
  universalIdentifier: LEADS_ON_WEB_FORM_ID,
  objectUniversalIdentifier: WEB_FORM_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'leads',
  label: 'Leads',
  icon: 'IconTargetArrow',
  relationTargetObjectMetadataUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: WEB_FORM_ON_LEAD_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
