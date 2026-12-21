import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { WEB_FORM_UNIVERSAL_IDENTIFIER } from '../objects/web-form.object';

export const OWNER_ON_WEB_FORM_ID = '8d76cddb-c9ca-4f55-a247-d835626ae473';
export const WEB_FORMS_ON_WORKSPACE_MEMBER_ID = '4ea4cc5f-3049-440c-8893-6e8838472c9b';

export default defineField({
  universalIdentifier: OWNER_ON_WEB_FORM_ID,
  objectUniversalIdentifier: WEB_FORM_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'owner',
  label: 'Owner',
  icon: 'IconUserCircle',
  description: 'Team member who gets the leads and the follow-up tasks',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: WEB_FORMS_ON_WORKSPACE_MEMBER_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'ownerId',
  },
});
