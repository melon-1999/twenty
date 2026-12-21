import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead.object';
import { WEB_FORM_UNIVERSAL_IDENTIFIER } from '../objects/web-form.object';

export const WEB_FORM_ON_LEAD_ID = '41a5ca56-1fbf-4b9f-a1e3-81096fb0e065';
export const LEADS_ON_WEB_FORM_ID = 'cf6a5d0e-d023-486a-b1e9-ef75aea58dbd';

export default defineField({
  universalIdentifier: WEB_FORM_ON_LEAD_ID,
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'webForm',
  label: 'Web form',
  icon: 'IconForms',
  relationTargetObjectMetadataUniversalIdentifier: WEB_FORM_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: LEADS_ON_WEB_FORM_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'webFormId',
  },
});
