import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';

export const COMPANY_ON_DEVICE_ID = 'cbe4e65b-c7c5-425e-9682-7ab8e448136e';
export const DEVICES_ON_COMPANY_ID = '7de26596-cabd-4413-bdc9-77a56c5992e9';

export default defineField({
  universalIdentifier: COMPANY_ON_DEVICE_ID,
  objectUniversalIdentifier:
    DEVICE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'company',
  label: 'Company',
  icon: 'IconBuildingSkyscraper',
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: DEVICES_ON_COMPANY_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'companyId',
  },
});
