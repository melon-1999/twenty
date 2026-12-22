import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';
import {
  PRODUCT_ON_DEVICE_ID,
  DEVICES_ON_PRODUCT_ID,
} from './product-on-device.field';

export default defineField({
  universalIdentifier: DEVICES_ON_PRODUCT_ID,
  objectUniversalIdentifier:
    PRODUCT_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'devices',
  label: 'Devices',
  icon: 'IconTools',
  relationTargetObjectMetadataUniversalIdentifier:
    DEVICE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: PRODUCT_ON_DEVICE_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
