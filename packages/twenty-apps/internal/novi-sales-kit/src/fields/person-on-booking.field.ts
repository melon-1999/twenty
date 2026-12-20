import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';

export const PERSON_ON_BOOKING_ID = '0238e048-7527-4a2a-a325-dbde61a6cd90';
export const BOOKINGS_ON_PERSON_ID = '3f7e4c56-4ed8-4520-bf66-9c3c2a75e8e1';

export default defineField({
  universalIdentifier: PERSON_ON_BOOKING_ID,
  objectUniversalIdentifier: BOOKING_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'person',
  label: 'Person',
  icon: 'IconUser',
  relationTargetObjectMetadataUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: BOOKINGS_ON_PERSON_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'personId',
  },
});
