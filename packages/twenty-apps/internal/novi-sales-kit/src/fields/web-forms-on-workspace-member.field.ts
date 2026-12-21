import {
  defineField,
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { WEB_FORM_UNIVERSAL_IDENTIFIER } from '../objects/web-form.object';
import {
  OWNER_ON_WEB_FORM_ID,
  WEB_FORMS_ON_WORKSPACE_MEMBER_ID,
} from './owner-on-web-form.field';

export default defineField({
  universalIdentifier: WEB_FORMS_ON_WORKSPACE_MEMBER_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'webForms',
  label: 'Web forms',
  icon: 'IconForms',
  relationTargetObjectMetadataUniversalIdentifier: WEB_FORM_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: OWNER_ON_WEB_FORM_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
