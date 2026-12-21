import { defineObject, FieldType } from 'twenty-sdk/define';

export const ROTATION_MEMBER_UNIVERSAL_IDENTIFIER =
  'e7f75fbb-da89-4fc6-8e2d-8ac5e1203649';

export const ROTATION_MEMBER_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  'b2022cfd-9792-4ece-8e21-218fd3ed6054';
export const ROTATION_MEMBER_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER =
  '1da2298b-532f-4078-bd14-88363cbd1502';
export const ROTATION_MEMBER_FOR_LEADS_FIELD_UNIVERSAL_IDENTIFIER =
  '92035988-f4eb-458a-9811-2f299935b358';
export const ROTATION_MEMBER_FOR_DEALS_FIELD_UNIVERSAL_IDENTIFIER =
  '468f0770-452e-454f-bf46-461e28bbb569';
export const ROTATION_MEMBER_LAST_LEAD_AT_FIELD_UNIVERSAL_IDENTIFIER =
  '889dd5ed-1acd-42a5-bd4b-bb0fbfe5791e';
export const ROTATION_MEMBER_LAST_DEAL_AT_FIELD_UNIVERSAL_IDENTIFIER =
  '0834aa6c-e231-4016-8d20-b0af3261e5b9';
export const ROTATION_MEMBER_LEADS_ASSIGNED_FIELD_UNIVERSAL_IDENTIFIER =
  '02e3b79b-16ba-4235-a9bd-0190fd3423ab';
export const ROTATION_MEMBER_DEALS_ASSIGNED_FIELD_UNIVERSAL_IDENTIFIER =
  'b9d08a65-08df-46bd-9b09-7d1d1894db7a';

export default defineObject({
  universalIdentifier: ROTATION_MEMBER_UNIVERSAL_IDENTIFIER,
  nameSingular: 'rotationMember',
  namePlural: 'rotationMembers',
  labelSingular: 'Rotation member',
  labelPlural: 'Lead rotation',
  description:
    'A team member who takes turns receiving new leads and deals without an owner',
  icon: 'IconArrowsShuffle',
  labelIdentifierFieldMetadataUniversalIdentifier:
    ROTATION_MEMBER_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: ROTATION_MEMBER_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
      description: 'Filled with the team member name when left empty',
      isNullable: true,
    },
    {
      universalIdentifier: ROTATION_MEMBER_IS_ACTIVE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'isActive',
      label: 'Active',
      icon: 'IconCheck',
      description: 'Turn off during holidays; the member is skipped',
      defaultValue: true,
    },
    {
      universalIdentifier: ROTATION_MEMBER_FOR_LEADS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'forLeads',
      label: 'Receives leads',
      icon: 'IconTargetArrow',
      defaultValue: true,
    },
    {
      universalIdentifier: ROTATION_MEMBER_FOR_DEALS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.BOOLEAN,
      name: 'forDeals',
      label: 'Receives deals',
      icon: 'IconCurrencyEuro',
      defaultValue: true,
    },
    {
      universalIdentifier: ROTATION_MEMBER_LAST_LEAD_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'lastLeadAssignedAt',
      label: 'Last lead received',
      icon: 'IconClock',
      description: 'Set automatically; the member waiting longest gets the next lead',
      isNullable: true,
    },
    {
      universalIdentifier: ROTATION_MEMBER_LAST_DEAL_AT_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.DATE_TIME,
      name: 'lastDealAssignedAt',
      label: 'Last deal received',
      icon: 'IconClock',
      description: 'Set automatically; the member waiting longest gets the next deal',
      isNullable: true,
    },
    {
      universalIdentifier: ROTATION_MEMBER_LEADS_ASSIGNED_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'leadsAssigned',
      label: 'Leads received',
      icon: 'IconHash',
      defaultValue: 0,
    },
    {
      universalIdentifier: ROTATION_MEMBER_DEALS_ASSIGNED_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'dealsAssigned',
      label: 'Deals received',
      icon: 'IconHash',
      defaultValue: 0,
    },
  ],
});
