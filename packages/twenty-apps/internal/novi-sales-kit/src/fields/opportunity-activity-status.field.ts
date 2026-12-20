import {
  defineField,
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';
import { ACTIVITY_STATUS } from '../utils/activity-status';

export const OPPORTUNITY_ACTIVITY_STATUS_FIELD_ID =
  '4ba6d7f3-50b0-481f-8579-8ab0b7da23d6';

export const ACTIVITY_STATUS_OPTIONS = [
  {
    id: '2bc31a62-365c-418a-881d-cb5a7c75c53c',
    value: ACTIVITY_STATUS.NONE,
    label: 'Keine Aktivität',
    position: 0,
    color: 'orange',
  },
  {
    id: 'f3522324-ade4-4230-b6e6-f5ee2ca5dde8',
    value: ACTIVITY_STATUS.OVERDUE,
    label: 'Überfällig',
    position: 1,
    color: 'red',
  },
  {
    id: '8d774a07-aa3a-4930-8ee8-5241de871ab4',
    value: ACTIVITY_STATUS.PLANNED,
    label: 'Geplant',
    position: 2,
    color: 'green',
  },
] as const;

export default defineField({
  universalIdentifier: OPPORTUNITY_ACTIVITY_STATUS_FIELD_ID,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'activityStatus',
  label: 'Activity status',
  description:
    'Set automatically; shows whether an open deal has a next activity',
  icon: 'IconAlertTriangle',
  isNullable: true,
  options: [...ACTIVITY_STATUS_OPTIONS],
});
