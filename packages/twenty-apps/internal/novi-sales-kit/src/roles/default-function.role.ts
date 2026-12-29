import {
  defineApplicationRole,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  SystemPermissionFlag,
} from 'twenty-sdk/define';
import { ACTIVITY_RULE_UNIVERSAL_IDENTIFIER } from '../objects/activity-rule.object';
import { BOOKING_PAGE_UNIVERSAL_IDENTIFIER } from '../objects/booking-page.object';
import { BOOKING_UNIVERSAL_IDENTIFIER } from '../objects/booking.object';
import { COMPANY_LOCATION_UNIVERSAL_IDENTIFIER } from '../objects/company-location.object';
import { DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER } from '../objects/deal-follower.object';
import { DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER } from '../objects/device-inspection.object';
import { DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/device.object';
import { EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER } from '../objects/email-template.object';
import { EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER } from '../objects/equipment-price.object';
import { FORMULA_FIELD_UNIVERSAL_IDENTIFIER } from '../objects/formula-field.object';
import { INBOX_THREAD_STATE_UNIVERSAL_IDENTIFIER } from '../objects/inbox-thread-state.object';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead.object';
import { LINE_ITEM_UNIVERSAL_IDENTIFIER } from '../objects/line-item.object';
import { OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER } from '../objects/opportunity-device.object';
import { PIPELINE_UNIVERSAL_IDENTIFIER } from '../objects/pipeline.object';
import { PRODUCT_UNIVERSAL_IDENTIFIER } from '../objects/product.object';
import { QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER } from '../objects/quote-template.object';
import { QUOTE_UNIVERSAL_IDENTIFIER } from '../objects/quote.object';
import { REMINDER_EMAIL_UNIVERSAL_IDENTIFIER } from '../objects/reminder-email.object';
import { ROTATION_MEMBER_UNIVERSAL_IDENTIFIER } from '../objects/rotation-member.object';
import { SALES_AUTOMATION_UNIVERSAL_IDENTIFIER } from '../objects/sales-automation.object';
import { SALES_GOAL_UNIVERSAL_IDENTIFIER } from '../objects/sales-goal.object';
import { SALES_NOTIFICATION_UNIVERSAL_IDENTIFIER } from '../objects/sales-notification.object';
import { SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER } from '../objects/sequence-enrollment.object';
import { SEQUENCE_SEND_UNIVERSAL_IDENTIFIER } from '../objects/sequence-send.object';
import { SEQUENCE_STEP_UNIVERSAL_IDENTIFIER } from '../objects/sequence-step.object';
import { SEQUENCE_UNIVERSAL_IDENTIFIER } from '../objects/sequence.object';
import { STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER } from '../objects/stage-requirement.object';
import { WEB_FORM_UNIVERSAL_IDENTIFIER } from '../objects/web-form.object';

export const DEFAULT_FUNCTION_ROLE_UNIVERSAL_IDENTIFIER =
  'b041f0d1-f981-4164-85ac-417a9c2fc905';

const APP_OBJECT_UNIVERSAL_IDENTIFIERS = [
  ACTIVITY_RULE_UNIVERSAL_IDENTIFIER,
  BOOKING_PAGE_UNIVERSAL_IDENTIFIER,
  BOOKING_UNIVERSAL_IDENTIFIER,
  COMPANY_LOCATION_UNIVERSAL_IDENTIFIER,
  DEAL_FOLLOWER_UNIVERSAL_IDENTIFIER,
  DEVICE_INSPECTION_UNIVERSAL_IDENTIFIER,
  DEVICE_UNIVERSAL_IDENTIFIER,
  EMAIL_TEMPLATE_UNIVERSAL_IDENTIFIER,
  EQUIPMENT_PRICE_UNIVERSAL_IDENTIFIER,
  FORMULA_FIELD_UNIVERSAL_IDENTIFIER,
  INBOX_THREAD_STATE_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
  LINE_ITEM_UNIVERSAL_IDENTIFIER,
  OPPORTUNITY_DEVICE_UNIVERSAL_IDENTIFIER,
  PIPELINE_UNIVERSAL_IDENTIFIER,
  PRODUCT_UNIVERSAL_IDENTIFIER,
  QUOTE_TEMPLATE_UNIVERSAL_IDENTIFIER,
  QUOTE_UNIVERSAL_IDENTIFIER,
  REMINDER_EMAIL_UNIVERSAL_IDENTIFIER,
  ROTATION_MEMBER_UNIVERSAL_IDENTIFIER,
  SALES_AUTOMATION_UNIVERSAL_IDENTIFIER,
  SALES_GOAL_UNIVERSAL_IDENTIFIER,
  SEQUENCE_ENROLLMENT_UNIVERSAL_IDENTIFIER,
  SEQUENCE_SEND_UNIVERSAL_IDENTIFIER,
  SEQUENCE_STEP_UNIVERSAL_IDENTIFIER,
  SEQUENCE_UNIVERSAL_IDENTIFIER,
  STAGE_REQUIREMENT_UNIVERSAL_IDENTIFIER,
  WEB_FORM_UNIVERSAL_IDENTIFIER,
];

const UPDATED_STANDARD_OBJECTS = [
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.note,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.noteTarget,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person,
];

const UPDATED_AND_DELETED_STANDARD_OBJECTS = [
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.messageThreadTarget,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.task,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.taskTarget,
];

export default defineApplicationRole({
  universalIdentifier: DEFAULT_FUNCTION_ROLE_UNIVERSAL_IDENTIFIER,
  label: 'Sales Kit default function role',
  description: 'Role the Sales Kit operations run as',
  // Stage requirements may name any relation of a deal, custom objects
  // included, so reading cannot be narrowed to a fixed list.
  canReadAllObjectRecords: true,
  // The public routes run with this role too: a function that writes to
  // another object needs its own entry below.
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  objectPermissions: [
    ...APP_OBJECT_UNIVERSAL_IDENTIFIERS.map((objectUniversalIdentifier) => ({
      objectUniversalIdentifier,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: true,
    })),
    {
      objectUniversalIdentifier: SALES_NOTIFICATION_UNIVERSAL_IDENTIFIER,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: true,
      canDestroyObjectRecords: true,
    },
    ...UPDATED_STANDARD_OBJECTS.map(({ universalIdentifier }) => ({
      objectUniversalIdentifier: universalIdentifier,
      canUpdateObjectRecords: true,
    })),
    ...UPDATED_AND_DELETED_STANDARD_OBJECTS.map(({ universalIdentifier }) => ({
      objectUniversalIdentifier: universalIdentifier,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: true,
    })),
  ],
  // The sequence and booking workflows act through a member's mailbox and
  // calendar; stages and boards of the pipelines need data model and views;
  // quotes store their PDF.
  permissionFlagUniversalIdentifiers: [
    SystemPermissionFlag.DATA_MODEL,
    SystemPermissionFlag.VIEWS,
    SystemPermissionFlag.UPLOAD_FILE,
    SystemPermissionFlag.SEND_EMAIL_TOOL,
    SystemPermissionFlag.CREATE_CALENDAR_EVENT_TOOL,
  ],
});
